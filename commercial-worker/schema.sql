CREATE TABLE IF NOT EXISTS requests (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')),
 updated_at TEXT NOT NULL DEFAULT (datetime('now')), name TEXT NOT NULL, email TEXT NOT NULL,
 company TEXT NOT NULL, service TEXT NOT NULL, description TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'recibida' CHECK(status IN ('recibida','revision','propuesta','aceptada','cerrada')),
 note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS requests_created ON requests(created_at);
CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS request_notifications (
 request_id TEXT PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','failed')),
 attempts INTEGER NOT NULL DEFAULT 0,
 next_attempt INTEGER NOT NULL DEFAULT 0,
 updated_at INTEGER NOT NULL DEFAULT 0,
 provider_id TEXT,
 last_error TEXT
);
CREATE INDEX IF NOT EXISTS request_notifications_due ON request_notifications(status,next_attempt);
