import { createRemoteJWKSet, jwtVerify, EncryptJWT, jwtDecrypt } from "jose";
const issuer = "https://auth.relnets.com/realms/auth-relnets";
const oidc = issuer + "/protocol/openid-connect/";

const keys = createRemoteJWKSet(new URL(oidc + "certs"));
const random = () => crypto.randomUUID() + crypto.randomUUID();
const digest = async (s) =>
  btoa(
    String.fromCharCode(
      ...new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
      ),
    ),
  )
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export default {
  async fetch(req, { DB, SESSION_KEY, STAGE }) {
    const preview = STAGE === "preview";
    const base = preview
        ? "https://account-preview.relnets.com"
        : "https://account.relnets.com",
      client_id = preview ? "relnets-account-preview" : "relnets-account-web",
      redirect_uri = base + "/callback";
    const url = new URL(req.url),
      path = url.pathname;
    const headers = new Headers({
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    });
    const reply = (body, status) => new Response(body, { status, headers });
    const go = (target) => {
      headers.set("Location", target);
      return reply(null, 303);
    };
    const read = (name) =>
      (req.headers.get("Cookie") || "")
        .split(/; */)
        .find((x) => x.startsWith("__Host-" + name + "="))
        ?.slice(name.length + 8);
    const set = (name, value, age) =>
      headers.append(
        "Set-Cookie",
        "__Host-" +
          name +
          "=" +
          value +
          "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=" +
          age,
      );
    if (url.origin !== base) return reply(null, 404);
    try {
      if (req.method === "HEAD" && path === "/") return go("/login");
      if (["/salir", "/cambiar"].includes(path) && req.method === "POST") {
        if (req.headers.get("Origin") !== base) return reply(null, 403);
        await DB.prepare("DELETE FROM sessions WHERE hash=?")
          .bind(await digest(read("sid") || ""))
          .run();
        set("sid", "", 0);
        set("login", "", 0);
        if (path === "/cambiar") return go("/login?cambiar=1");
        headers.set("Content-Type", "text/html;charset=utf-8");
        return reply(
          `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sesión cerrada</title><main style="font:17px system-ui;margin:10vh auto;max-width:32rem;padding:1rem;color:#172e53"><h1>Sesión del portal cerrada</h1><p>Tu sesión de RelNets ID sigue activa en este navegador.</p><p><a href="${oidc}logout?client_id=${client_id}">Cerrar sesión en RelNets ID</a></p><a href="/login?cambiar=1">Usar otra cuenta</a></main></html>`,
          200,
        );
      }
      if (req.method !== "GET") return reply(null, 405);
      if (path === "/login" || path === "/callback") {
        const key = Uint8Array.from(atob(SESSION_KEY), (c) => c.charCodeAt(0));
        if (path === "/login") {
          const state = random(),
            nonce = random(),
            verifier = random();
          set(
            "login",
            await new EncryptJWT({ state, nonce, verifier })
              .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
              .setExpirationTime("5m")
              .encrypt(key),
            300,
          );
          return go(
            oidc +
              "auth?" +
              new URLSearchParams({
                client_id,
                redirect_uri,
                response_type: "code",
                scope: "openid",
                ...(url.searchParams.get("cambiar") === "1"
                  ? { prompt: "login" }
                  : {}),
                state,
                nonce,
                code_challenge: await digest(verifier),
                code_challenge_method: "S256",
              }),
          );
        }
        const { payload: p } = await jwtDecrypt(read("login"), key);
        set("login", "", 0);
        const code = url.searchParams.get("code");
        if (!code || url.searchParams.get("state") !== p.state)
          return reply(null, 403);
        const r = await fetch(oidc + "token", {
          method: "POST",
          redirect: "manual",
          body: new URLSearchParams({
            client_id,
            redirect_uri,
            code,
            code_verifier: p.verifier,
            grant_type: "authorization_code",
          }),
        });
        if (!r.ok) return reply(null, 403);
        const { payload: t } = await jwtVerify(
          (await r.json()).id_token,
          keys,
          {
            algorithms: ["RS256"],
            issuer,
            audience: client_id,
            requiredClaims: ["exp", "sub", "iat"],
            maxTokenAge: "5m",
          },
        );
        if (t.nonce !== p.nonce || t.azp !== client_id) return reply(null, 403);
        const sid = random(),
          age = Math.min(300, t.exp - Math.floor(Date.now() / 1000));
        await DB.batch([
          DB.prepare(
            "DELETE FROM sessions WHERE expires<=unixepoch() OR hash=?",
          ).bind(await digest(read("sid") || "")),
          DB.prepare("INSERT INTO sessions VALUES(?,?,unixepoch()+?)").bind(
            await digest(sid),
            t.sub,
            age,
          ),
        ]);
        set("sid", sid, age);
        return go("/");
      }
      if (path !== "/") return reply(null, 404);
      if (!read("sid")) return go("/login");
      const user = await DB.prepare(
        "SELECT u.id FROM sessions s LEFT JOIN external_identities i ON i.sub=s.sub AND i.issuer=? LEFT JOIN users u ON u.id=i.user_id WHERE s.hash=? AND s.expires>unixepoch() AND i.revoked_at IS NULL AND u.disabled_at IS NULL",
      )
        .bind(issuer, await digest(read("sid")))
        .first();
      if (!user) {
        set("sid", "", 0);
        return reply("Sesión vencida o identidad sin acceso.", 403);
      }
      const { results } = !user.id
        ? { results: [] }
        : await DB.prepare(
            "SELECT s.name,s.organization,g.app,g.role FROM active_spaces s LEFT JOIN active_grants g USING(user_id,workspace) WHERE s.user_id=?",
          )
            .bind(user.id)
            .all();
      headers.set("Content-Type", "text/html;charset=utf-8");
      return reply(
        `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi cuenta · RelNets ID</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#172e53;background:#f5f8fe;font:16px/1.55 system-ui}header{display:flex;align-items:center;gap:12px;background:white;border-bottom:1px solid #d8e3f2;padding:16px max(5%,calc(50% - 510px));font-size:20px;font-weight:700}img{border-radius:10px}main{width:min(90%,1020px);margin:5vh auto}h1{font-size:clamp(32px,5vw,50px);letter-spacing:-.04em;margin-bottom:0}p{color:#496380;margin:6px 0 28px}nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,272px),1fr));gap:16px}a,article,button{display:block;background:white;border:1px solid #d8e3f2;padding:22px;border-radius:16px;color:#1545a0;text-decoration:none;font:inherit;overflow-wrap:anywhere}a:hover,button:hover{border-color:#1762db;background:#edf4ff;cursor:pointer}a b{display:block;font-size:18px}small{color:#496380}h2{margin-top:38px}form{margin-top:2rem}button{padding:10px 16px}
</style>
<header><img width="42" height="42" alt="" src="data:image/webp;base64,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">RelNets ID</header><main><h1>Mi cuenta</h1><p>Administra tu identidad y el acceso a tus aplicaciones.</p><nav>${[
          ["", "Información personal", "Nombre y correo electrónico"],
          [
            "account-security/signing-in",
            "Seguridad",
            "Contraseña, passkeys y segundo factor",
          ],
          [
            "account-security/linked-accounts",
            "Cuentas vinculadas",
            "Métodos de inicio de sesión externos",
          ],
          [
            "account-security/device-activity",
            "Dispositivos y sesiones",
            "Revisa los accesos y cierra sesiones",
          ],
          [
            "applications",
            "Aplicaciones y privacidad",
            "Consulta y revoca permisos",
          ],
          [
            "organizations",
            "Mis organizaciones",
            "Consulta tus organizaciones de RelNets ID",
          ],
        ]
          .map(
            ([route, label, hint]) =>
              '<a href="' +
              issuer +
              "/account/#/" +
              route +
              '"><b>' +
              label +
              " ↗</b><small>" +
              hint +
              "</small></a>",
          )
          .join("")}</nav>
<h2>Mis espacios</h2>${results.map((x) => "<article>" + [x.organization, x.name, x.app, x.role].filter(Boolean).map(escape).join(" · ") + "</article>").join("") || "Aún no tienes espacios."}
<form method="post" action="/cambiar"><button>Cambiar de cuenta</button></form><form method="post" action="/salir"><button>Cerrar sesión del portal</button></form></main></html>`,
        200,
      );
    } catch {
      return reply("No se pudo validar la sesión.", 403);
    }
  },
};
