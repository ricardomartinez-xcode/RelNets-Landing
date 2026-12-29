"""Dedicated browser surface. The gateway remains authoritative for all API calls."""
import re
import jwt
import aeris_sso
from pathlib import Path
from urllib.parse import parse_qs
import httpx
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import Response, RedirectResponse, HTMLResponse
from direct import router
import gateway_store
import gateway_auth

app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None,redirect_slashes=False)
app.include_router(router)
HOST='aeris.relnets.com'
BASE='https://'+HOST
ROOT=Path(gateway_store.__file__).parent
CSP="default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"

@app.middleware('http')
async def protect(request:Request,call_next):
    if request.headers.get('host')!=HOST or 'x-astraea-gateway' in request.headers:
        return Response(status_code=404)
    response=await call_next(request)
    response.headers.update({'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
        'X-Content-Type-Options':'nosniff','Content-Security-Policy':CSP})
    return response

async def owner(request):
    if not gateway_store.postgres_active():
        raise HTTPException(503)
    if not request.cookies.get(gateway_auth.COOKIE):
        raise HTTPException(401)
    await gateway_auth.actor(request,True)

@app.get('/admin')
@app.get('/admin/')
async def home(request:Request):
    if request.query_params.get('local')=='1' or request.query_params.get('legacy')=='1':
        return RedirectResponse('/recovery',303)
    try:
        await owner(request)
    except HTTPException as exc:
        if exc.status_code not in (401,403):raise
        return RedirectResponse('/admin/oidc/start',303)
    return HTMLResponse((ROOT/'gateway_admin.html').read_text().replace('app.js?v=sso-agents29','app.js?v=rnid29'))

@app.get('/admin/app.js')
async def script(request:Request):
    await owner(request)
    src=(ROOT/'gateway_admin.js').read_text()
    start=src.index(" if(new URLSearchParams(location.search).get('local')")
    end=src.index('})();',start)
    src=src[:start]+""" try {await load()} catch {msg('No se pudo cargar la sesión. Recarga el panel.',true)}
"""+src[end:]
    src=src.replace("location.replace('/cdn-cgi/access/logout')","location.replace('https://auth.relnets.com/realms/auth-relnets/protocol/openid-connect/logout?client_id=relnets-aeris-web')")
    return Response(src,media_type='application/javascript')

@app.api_route('/admin/{path:path}',methods=['GET','POST','DELETE'])
async def proxy(path:str,request:Request):
    if not re.fullmatch(r'[a-zA-Z0-9_.:@/-]+',path) or any(x in ('','.','..') for x in path.split('/')) or path.split('/')[0] in ('login','sso','oidc'):
        raise HTTPException(404)
    await owner(request)
    headers={k:v for k,v in request.headers.items() if k in {'cookie','origin','content-type','x-csrf-token'}}
    if int(request.headers.get('content-length','0'))>2097152:raise HTTPException(413)
    async with httpx.AsyncClient(trust_env=False,timeout=45) as client:
        r=await client.request(request.method,'http://127.0.0.1:8778/admin/'+path,params=request.query_params.multi_items(),headers=headers,content=await request.body())
    return Response(r.content,status_code=r.status_code,headers={k:v for k,v in r.headers.items() if k in {'content-type','content-disposition','set-cookie','retry-after','location'}})

@app.api_route('/recovery',methods=['GET','POST'])
async def recovery(request:Request):
    # Kept outside the admin app. Require the original Access owner AND local password.
    try:
        assertion=request.headers['cf-access-jwt-assertion']
        async with httpx.AsyncClient(trust_env=False,timeout=6) as c:
            response=await c.get(aeris_sso.ISSUER+'/cdn-cgi/access/certs')
            response.raise_for_status()
            kid=jwt.get_unverified_header(assertion)['kid']
            key,=[k for k in jwt.PyJWKSet.from_dict(response.json()).keys if k.key_id==kid]
        aeris_sso.decode(assertion,key.key,__import__('os').environ['AERIS_KEYCLOAK_OWNER'])
    except Exception:
        raise HTTPException(403) from None
    if request.method=='GET':
        return HTMLResponse('<html lang="es"><meta charset="utf-8"><title>Aeris</title><form method="post"><label>Contraseña de recuperación de Aeris <input type="password" name="password" required maxlength="256"></label><button>Entrar</button></form></html>')
    if request.headers.get('origin')!=BASE or not request.headers.get('cf-access-jwt-assertion'):
        raise HTTPException(403)
    if not 0<int(request.headers.get('content-length','0'))<=4096:raise HTTPException(400)
    pw=parse_qs((await request.body()).decode()).get('password',[''])[0]
    async with httpx.AsyncClient(trust_env=False,timeout=10) as client:
        r=await client.post('http://127.0.0.1:8778/admin/login',headers={'Origin':BASE},json={'password':pw})
    if r.status_code!=200 or 'set-cookie' not in r.headers:raise HTTPException(403)
    return RedirectResponse('/admin/',303,headers={'Set-Cookie':r.headers['set-cookie']})
