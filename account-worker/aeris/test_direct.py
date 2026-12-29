import asyncio,os,time
from urllib.parse import urlsplit,parse_qs
from cryptography.hazmat.primitives.asymmetric import rsa
from direct import start,validate,CLIENT,ISSUER,jwt
from fastapi import HTTPException
os.environ.pop('AERIS_VERIFIED_OWNER_SUB',None)
try:
    asyncio.run(start())
    raise AssertionError('Unbound login')
except HTTPException as e:
    assert e.status_code==503
os.environ['AERIS_VERIFIED_OWNER_SUB']='test-owner'
r=asyncio.run(start())
q=parse_qs(urlsplit(r.headers['location']).query)
assert q['code_challenge_method']==['S256'] and 'HttpOnly' in r.headers['set-cookie']
key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
claims=dict(iss=ISSUER,aud=CLIENT,azp=CLIENT,sub='test-owner',iat=int(time.time()),exp=int(time.time())+60,nonce='n')
def check(**overrides):
    return validate(jwt.encode({**claims,**overrides},key,algorithm='RS256'),key.public_key(),'n')
assert check()['sub']=='test-owner'
for k in ['iss','aud','azp','sub','nonce','exp','iat']:
    try:
        check(**{k:1 if k in ('exp','iat') else 'other'})
        raise AssertionError(k)
    except (ValueError,jwt.InvalidTokenError):
        pass
print('Pending owner denied, PKCE, signed claims, subject isolation and expiry OK')
