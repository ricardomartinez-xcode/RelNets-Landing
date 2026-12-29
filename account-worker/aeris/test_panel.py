import sys, time, os, hashlib, sqlite3
from types import SimpleNamespace
from unittest.mock import patch
from urllib.parse import parse_qs,urlsplit
from fastapi import FastAPI
from fastapi.testclient import TestClient
from cryptography.hazmat.primitives.asymmetric import rsa
from direct import router, jwt, digest, CLIENT, ISSUER, COOKIE
import direct

app=FastAPI()
app.include_router(router)
client=TestClient(app,base_url="https://aeris.relnets.com",follow_redirects=False)
db=sqlite3.connect(':memory:',check_same_thread=False)
db.execute("create table sessions(hash primary key,identity,csrf,expires)")
key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
jwk=jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key(),as_dict=True)
jwk.update(kid="demo",alg="RS256",use="sig")
store=SimpleNamespace(db=lambda:db,postgres_active=lambda:True,audit=lambda *a:None,
    get=lambda *a:dict(owner=True,enabled=True,identities=['ricardo']))
class Provider:
    def __init__(self,**kwargs): pass
    async def __aenter__(self): return self
    async def __aexit__(self,*a): pass
    async def post(self,url,data):
        assert digest(data['code_verifier'])==params['code_challenge'][0]
        t=jwt.encode(dict(iss=ISSUER,aud=CLIENT,azp=CLIENT,sub='demo',iat=int(time.time()),
            exp=int(time.time())+300,nonce=params['nonce'][0]),key,algorithm='RS256',headers={'kid':'demo'})
        return SimpleNamespace(raise_for_status=lambda:None,json=lambda:dict(id_token=t))
    async def get(self,url):
        return SimpleNamespace(raise_for_status=lambda:None,json=lambda:dict(keys=[jwk]))
with patch.dict(os.environ,{'AERIS_VERIFIED_OWNER_SUB':'demo'}),patch.dict(sys.modules,
    gateway_store=store,gateway_auth=SimpleNamespace(COOKIE='__Host-admin')),patch.object(direct.httpx,'AsyncClient',Provider):
    for i in range(2):
        r=client.get('/admin/oidc/start')
        params=parse_qs(urlsplit(r.headers['location']).query)
        r=client.get('/admin/oidc/callback',params={'code':'demo','state':params['state'][0]})
        assert r.status_code==303 and COOKIE not in client.cookies
        sid=client.cookies['__Host-admin']
        assert db.execute("select hash from sessions").fetchall()==[(hashlib.sha256(sid.encode()).hexdigest(),)]
        assert client.get('/admin/oidc/callback',params={'code':'demo','state':params['state'][0]}).status_code==403
print('Isolated owner login, session rotation and replay rejection OK')
