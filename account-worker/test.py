import sqlite3
from pathlib import Path
db=sqlite3.connect(':memory:')
db.executescript('PRAGMA foreign_keys=ON;'+Path('migrations/0001.sql').read_text())
db.executescript("""
insert into users(id) values('a'),('b');
insert into organizations values('org','Test');
insert into memberships values('org','a','member',null);
insert into workspaces values('shared','Team',null,'org'),('personal','Home','a',null);
insert into workspace_members select w.id,u.id,'reader',null from workspaces w cross join users u;
insert into application_entitlements select workspace,user_id,'mail','reader',null from workspace_members;
""")
def grants():
    return db.execute('select user_id,workspace from active_grants order by workspace').fetchall()
assert grants()==[('a','personal'),('a','shared')]
db.execute("update memberships set revoked_at=1")
assert grants()==[('a','personal')]
db.execute("update application_entitlements set revoked_at=1")
assert grants()==[]
print('Isolation and revocation OK')
