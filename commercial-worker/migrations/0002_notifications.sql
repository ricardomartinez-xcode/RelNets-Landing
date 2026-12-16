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
