"""Direct panel login. Mount only after proof and removal of the proof route."""
import base64
import hashlib
import os
import secrets
import time
from urllib.parse import urlencode

import httpx
import jwt
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse

ISSUER = 'https://auth.relnets.com/realms/auth-relnets'
ENDPOINT = ISSUER + '/protocol/openid-connect/'
CLIENT = 'relnets-aeris-web'
CALLBACK = 'https://aeris.relnets.com/admin/oidc/callback'
COOKIE = '__Host-aeris-oidc'
router = APIRouter(prefix='/admin/oidc')


def digest(value):
    raw = hashlib.sha256(value.encode()).digest()
    return base64.urlsafe_b64encode(raw).decode().rstrip('=')


def validate(token, key, nonce):
    claims = jwt.decode(token, key, algorithms=['RS256'], issuer=ISSUER,
                        audience=CLIENT, options={'require':['exp','iat','sub','nonce','azp']})
    expected = os.environ.get('AERIS_VERIFIED_OWNER_SUB')
    if (not expected or claims['sub'] != expected or claims['azp'] != CLIENT
            or claims['nonce'] != nonce or time.time()-claims['iat'] > 300):
        raise ValueError('Access denied')
    return claims


@router.get('/start')
async def start():
    if not os.environ.get('AERIS_VERIFIED_OWNER_SUB'):
        raise HTTPException(503)
    verifier = secrets.token_urlsafe(48)
    params = dict(client_id=CLIENT, redirect_uri=CALLBACK, scope='openid',
                  response_type='code', state=digest('state:'+verifier),
                  nonce=digest('nonce:'+verifier), code_challenge=digest(verifier),
                  code_challenge_method='S256')
    response = RedirectResponse(ENDPOINT+'auth?'+urlencode(params),303)
    response.set_cookie(COOKIE,verifier,secure=True,httponly=True,samesite='lax',max_age=300,path='/')
    return response


@router.get('/callback')
async def callback(request:Request):
    import gateway_auth as auth
    import gateway_store as store
    verifier = request.cookies.get(COOKIE,'')
    q = request.query_params
    if (not verifier or not q.get('code') or q.get('iss',ISSUER)!=ISSUER
            or q.get('state') != digest('state:'+verifier)):
        raise HTTPException(403)
    try:
        async with httpx.AsyncClient(timeout=6,trust_env=False,follow_redirects=False) as client:
            response = await client.post(ENDPOINT+'token',data=dict(
                grant_type='authorization_code', client_id=CLIENT, redirect_uri=CALLBACK,
                code=q['code'],code_verifier=verifier))
            response.raise_for_status()
            token = response.json()['id_token']
            certs = await client.get(ENDPOINT+'certs')
            certs.raise_for_status()
            kid = jwt.get_unverified_header(token)['kid']
            key, = [k for k in jwt.PyJWKSet.from_dict(certs.json()).keys
                    if k.key_id == kid and k.public_key_use == 'sig' and k.algorithm_name == 'RS256']

    except Exception:
        raise HTTPException(403,'RelNets ID unavailable') from None
    try:
        claims = validate(token,key.key,digest('nonce:'+verifier))
    except (ValueError,jwt.InvalidTokenError):
        raise HTTPException(403,'Access denied') from None
    if not store.postgres_active():
        raise HTTPException(503)
    identity = store.get('identity','ricardo') or {}
    panel = store.get('client','owner-panel') or {}
    if not (identity.get('owner') and identity.get('enabled',True)
            and panel.get('enabled',True) and 'ricardo' in panel.get('identities',[])):
        raise HTTPException(403)
    now=time.time()
    ttl=min(300,int(claims['exp']-now))
    if ttl<1:
        raise HTTPException(403)
    sid='rnid.'+secrets.token_urlsafe(48)
    old=request.cookies.get(auth.COOKIE,'')
    with store.db() as db:
        db.execute('DELETE FROM sessions WHERE expires<?',(now,))
        db.execute('DELETE FROM sessions WHERE hash=?',(hashlib.sha256(old.encode()).hexdigest(),))
        db.execute('INSERT INTO sessions VALUES(?,?,?,?)',
                   (hashlib.sha256(sid.encode()).hexdigest(),'ricardo',secrets.token_urlsafe(32),now+ttl))
    store.audit({'sub':'ricardo','client':'owner-panel'},'admin.rnid.login')

    result=RedirectResponse('/admin/',303,headers={'Referrer-Policy':'no-referrer'})
    result.delete_cookie(COOKIE,path='/',secure=True,httponly=True,samesite='lax')
    result.set_cookie(auth.COOKIE,sid,secure=True,httponly=True,samesite='strict',path='/',max_age=ttl)
    return result
