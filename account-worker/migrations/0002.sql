CREATE TABLE sessions(hash TEXT PRIMARY KEY NOT NULL, sub TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX expiry ON sessions(expires);
