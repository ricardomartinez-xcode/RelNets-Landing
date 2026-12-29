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

const base = "https://aeris.relnets.com",
  client_id = "relnets-aeris-web",
  redirect_uri = base + "/admin/oidc/callback";
const cf = "https://withered-glade-36de.cloudflareaccess.com";
const accessKeys = createRemoteJWKSet(new URL(cf + "/cdn-cgi/access/certs"));
const audience =
  "c3498b98d21b4de238429e8a060a206638352936d79ff2fe6fe26891b2c7c7a8";
export default {
  async fetch(req, { DB, SESSION_KEY }) {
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
      if (
        req.method !== "GET" ||
        !["/admin/oidc/start", "/admin/oidc/callback"].includes(path)
      )
        return reply(null, 404);
      const { payload: a } = await jwtVerify(
        req.headers.get("Cf-Access-Jwt-Assertion") || "",
        accessKeys,
        {
          issuer: cf,
          audience,
          algorithms: ["RS256"],
          requiredClaims: ["sub", "exp", "iat"],
        },
      );
      if (a.type !== "app" || a.service_token_id || a.common_name)
        return reply(null, 403);
      const owner = await fetch(base + "/admin/state", {
        redirect: "manual",
        headers: {
          cookie: req.headers.get("cookie") || "",
          "Cf-Access-Jwt-Assertion": req.headers.get("Cf-Access-Jwt-Assertion"),
        },
      });
      await owner.body?.cancel();
      if (
        owner.status !== 200 ||
        !owner.headers.get("Content-Type")?.includes("application/json")
      )
        return reply(
          "Abre el panel de Aeris como propietario y vuelve a intentarlo.",
          403,
        );
      const key = Uint8Array.from(atob(SESSION_KEY), (c) => c.charCodeAt(0));
      if (path === "/admin/oidc/start") {
        const state = random(),
          nonce = random(),
          verifier = random();
        set(
          "rnid-proof",
          await new EncryptJWT({ owner: a.sub, state, nonce, verifier })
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
      const { payload: p } = await jwtDecrypt(read("rnid-proof"), key);
      set("rnid-proof", "", 0);
      const code = url.searchParams.get("code");
      if (
        p.owner !== a.sub ||
        !code ||
        url.searchParams.get("state") !== p.state
      )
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
      const { payload: t } = await jwtVerify((await r.json()).id_token, keys, {
        algorithms: ["RS256"],
        issuer,
        audience: client_id,
        requiredClaims: ["exp", "sub", "iat"],
        maxTokenAge: "5m",
      });
      if (t.nonce !== p.nonce || t.azp !== client_id) return reply(null, 403);

      const result = await DB.prepare(
        `INSERT INTO audit_events(user_id,action)
SELECT i.user_id,'aeris.owner.proof' FROM external_identities i
JOIN users u ON i.user_id=u.id JOIN external_identities h ON h.user_id=u.id
WHERE i.issuer=? AND i.sub=? AND h.issuer='https://sso.relnets.com/realms/aeris'
AND h.revoked_at IS NULL AND i.revoked_at IS NULL AND u.disabled_at IS NULL`,
      )
        .bind(issuer, t.sub)
        .run();
      if (result.meta.changes !== 1)
        return reply("Identidad sin vínculo histórico verificado.", 403);
      return go("/admin/");
    } catch {
      return reply("No se pudo confirmar la identidad de Aeris.", 403);
    }
  },
};
