import sys,uuid,tempfile,subprocess
central,legacy=map(uuid.UUID,sys.stdin.read().strip().split('|'))
user,space=uuid.uuid4(),uuid.uuid4()
with tempfile.NamedTemporaryFile(mode='w',suffix='.sql') as f:
    f.write(f"""
INSERT INTO users(id) VALUES('{user}');
INSERT INTO external_identities VALUES
('https://auth.relnets.com/realms/auth-relnets','{central}','{user}','Keycloak local',NULL),
('https://sso.relnets.com/realms/aeris','{legacy}','{user}','Keycloak federated_identity',NULL);
INSERT INTO workspaces VALUES('{space}','Personal','{user}',NULL);
INSERT INTO workspace_members VALUES('{space}','{user}','owner',NULL);
INSERT INTO audit_events(user_id,action) VALUES('{user}','import.aeris.link');
""")
    f.flush()
    subprocess.run(['wrangler','d1','execute','DB','--config','./wrangler.toml','--remote','--file',f.name,'--yes'],check=True)
