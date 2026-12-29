from fastapi.testclient import TestClient
from unittest.mock import patch,AsyncMock
from panel import app,gateway_auth,gateway_store
from subprocess import run
client=TestClient(app,base_url='https://aeris.relnets.com',follow_redirects=False)
assert client.get('/admin/').headers['location']=='/admin/oidc/start'
assert client.get('/admin/oidc/start').headers['location'].startswith('https://auth.relnets.com/realms/auth-relnets/')
for path in ['state','app.js','export','jobs']:
    assert client.get('/admin/'+path).status_code==401
for path in ['login','sso']:
    assert client.post('/admin/'+path).status_code==404
assert client.get('/recovery').status_code==403
assert client.get('/admin/',headers={'x-astraea-gateway':'bogus'}).status_code==404
client.cookies.set(gateway_auth.COOKIE,'test')
with patch.object(gateway_auth,'actor',AsyncMock()),patch.object(gateway_store,'postgres_active',return_value=True):
    assert 'rnid29' in client.get('/admin/').text
    r=client.get('/admin/app.js')
    assert r.status_code==200 and '/admin/sso' not in r.text and 'await load()' in r.text
    run(['node','--check'],input=r.content,check=True)
print('Panel redirects, access checks and script OK')
