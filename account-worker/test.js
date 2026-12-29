import worker from "./index.js";
import assert from "node:assert/strict";
const call = (p, opts) =>
  worker.fetch(new Request("https://account.relnets.com" + p, opts), {
    SESSION_KEY: btoa("a".repeat(32)),
    DB: { prepare: () => ({ bind: () => ({ first: async () => null }) }) },
  });
assert.equal((await call("/")).headers.get("location"), "/login");
assert.equal((await call("/salir", { method: "POST" })).status, 403);
assert.equal(
  (await call("/", { headers: { cookie: "__Host-sid=expired" } })).status,
  403,
);
const r = await call("/login");
assert.equal(
  new URL(r.headers.get("location")).searchParams.get("code_challenge_method"),
  "S256",
);
assert.equal(
  (
    await call("/callback?code=x&state=wrong", {
      headers: { cookie: r.headers.get("set-cookie").split(";")[0] },
    })
  ).status,
  403,
);
assert.equal((await call("/cambiar", { method: "POST" })).status, 403);
assert.equal(
  new URL(
    (await call("/login?cambiar=1")).headers.get("location"),
  ).searchParams.get("prompt"),
  "login",
);
assert.equal((await call("/", { method: "HEAD" })).status, 303);
import { catalog } from "./catalog.js";
const cards = catalog(
  ["relnets-mail-web", "relnets-commercial-web", "https://example.invalid"].map(
    (app) => ({ app, workspace: "w", name: "Personal" }),
  ),
  String,
);
assert.equal(cards.match(/Personal/g).length, 1);
assert.equal(cards.match(/<a href/g).length, 2);
assert(!cards.includes("example.invalid"));
assert(!catalog([], String).includes("Mis aplicaciones"));
