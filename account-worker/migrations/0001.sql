CREATE TABLE users(id TEXT PRIMARY KEY NOT NULL, disabled_at INTEGER);
CREATE TABLE external_identities(
 issuer TEXT NOT NULL, sub TEXT NOT NULL CHECK(length(sub)>0),
 user_id TEXT NOT NULL REFERENCES users(id), evidence TEXT NOT NULL, revoked_at INTEGER,
 PRIMARY KEY(issuer,sub), UNIQUE(user_id,issuer));
CREATE TABLE organizations(id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL);
CREATE TABLE memberships(
 org TEXT NOT NULL REFERENCES organizations(id), user_id TEXT NOT NULL REFERENCES users(id),
 role TEXT NOT NULL, revoked_at INTEGER, PRIMARY KEY(org,user_id));
CREATE TABLE workspaces(
 id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL,
 owner TEXT UNIQUE REFERENCES users(id), org TEXT REFERENCES organizations(id),
 CHECK((owner IS NULL) != (org IS NULL)));
CREATE TABLE workspace_members(
 workspace TEXT NOT NULL REFERENCES workspaces(id), user_id TEXT NOT NULL REFERENCES users(id),
 role TEXT NOT NULL, revoked_at INTEGER, PRIMARY KEY(workspace,user_id));
CREATE TABLE application_entitlements(
 workspace TEXT NOT NULL,user_id TEXT NOT NULL,app TEXT NOT NULL,role TEXT NOT NULL,revoked_at INTEGER,
 PRIMARY KEY(workspace,user_id,app), FOREIGN KEY(workspace,user_id) REFERENCES workspace_members(workspace,user_id));
CREATE TABLE audit_events(id INTEGER PRIMARY KEY, user_id TEXT REFERENCES users(id), action TEXT NOT NULL, created_at INTEGER DEFAULT(unixepoch()));
CREATE VIEW active_spaces AS
 SELECT u.id AS user_id,w.id AS workspace,w.name,o.name AS organization,m.role AS org_role,s.role
 FROM users u JOIN workspace_members s ON s.user_id=u.id JOIN workspaces w ON w.id=s.workspace
 LEFT JOIN organizations o ON o.id=w.org LEFT JOIN memberships m ON m.org=w.org AND m.user_id=u.id
 WHERE u.disabled_at IS NULL AND s.revoked_at IS NULL AND
 (w.owner=u.id OR (m.user_id IS NOT NULL AND m.revoked_at IS NULL));
CREATE VIEW active_grants AS SELECT s.user_id,s.workspace,e.app,e.role
 FROM active_spaces s JOIN application_entitlements e USING(user_id,workspace) WHERE e.revoked_at IS NULL;
