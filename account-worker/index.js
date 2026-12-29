import { createRemoteJWKSet, jwtVerify, EncryptJWT, jwtDecrypt } from "jose";
const base = "https://account.relnets.com",
  issuer = "https://auth.relnets.com/realms/auth-relnets";
const oidc = issuer + "/protocol/openid-connect/",
  client_id = "relnets-account-web",
  redirect_uri = base + "/callback";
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
  async fetch(req, { DB, SESSION_KEY }) {
    const url = new URL(req.url),
      path = url.pathname;
    const headers = new Headers({
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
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
      if (path === "/salir" && req.method === "POST") {
        if (req.headers.get("Origin") !== base) return reply(null, 403);
        await DB.prepare("DELETE FROM sessions WHERE hash=?")
          .bind(await digest(read("sid") || ""))
          .run();
        set("sid", "", 0);
        set("login", "", 0);
        return reply(
          "Sesión del portal cerrada. La sesión de RelNets ID sigue activa.",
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
          redirect: "error",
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
        "SELECT u.id FROM sessions s JOIN external_identities i ON i.sub=s.sub JOIN users u ON u.id=i.user_id WHERE s.hash=? AND s.expires>unixepoch() AND i.issuer=? AND i.revoked_at IS NULL AND u.disabled_at IS NULL",
      )
        .bind(await digest(read("sid")), issuer)
        .first();
      if (!user) {
        set("sid", "", 0);
        return reply("Sesión vencida o identidad sin acceso.", 403);
      }
      const { results } = await DB.prepare(
        "SELECT s.name,s.organization,g.app,g.role FROM active_spaces s LEFT JOIN active_grants g USING(user_id,workspace) WHERE s.user_id=?",
      )
        .bind(user.id)
        .all();
      headers.set("Content-Type", "text/html;charset=utf-8");
      return reply(
        `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi cuenta · RelNets ID</title>
<style>body{background:#f2f6ff;color:#122959;font:1rem system-ui;margin:6vh auto;padding:1rem;max-width:960px}nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:1rem}a,article,button{display:block;background:white;border:1px solid #dbe5fa;padding:1.3rem;border-radius:16px;color:#1246ac;text-decoration:none;font:inherit;overflow-wrap:anywhere}a:hover,button:hover{background:#164ad0;color:white;cursor:pointer}form{margin-top:2rem}</style>
<header>RelNets ID</header><main><h1>Mi cuenta</h1><nav>${[
          ["personal-info", "Información personal"],
          ["account-security/signing-in", "Contraseña, passkeys y MFA"],
          ["account-security/linked-accounts", "Cuentas vinculadas"],
          ["account-security/device-activity", "Dispositivos y sesiones"],
          ["applications", "Aplicaciones y permisos"],
        ]
          .map(
            ([route, label]) =>
              '<a href="' +
              issuer +
              "/account/#/" +
              route +
              '">' +
              label +
              " ↗</a>",
          )
          .join("")}</nav>
<h2>Mis espacios</h2>${results.map((x) => "<article>" + [x.organization, x.name, x.app, x.role].filter(Boolean).map(escape).join(" · ") + "</article>").join("") || "Aún no tienes espacios."}
<form method="post" action="/salir"><button>Cerrar sesión del portal</button></form></main></html>`,
        200,
      );
    } catch {
      return reply("No se pudo validar la sesión.", 403);
    }
  },
};
