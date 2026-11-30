CREATE TABLE IF NOT EXISTS requests (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')),
 updated_at TEXT NOT NULL DEFAULT (datetime('now')), name TEXT NOT NULL, email TEXT NOT NULL,
 company TEXT NOT NULL, service TEXT NOT NULL, description TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'recibida' CHECK(status IN ('recibida','revision','propuesta','aceptada','cerrada')),
 note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS requests_created ON requests(created_at);
CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
