from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import Response
from direct import router
import gateway_store

app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
app.include_router(router)

@app.middleware('http')
async def protect(request:Request,call_next):
    if request.headers.get('host')!='aeris.relnets.com':
        return Response(status_code=404)
    response=await call_next(request)
    response.headers.update({'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
        'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"})
    return response

@app.get('/admin/app.js')
def script():
    src=Path(gateway_store.__file__).with_name('gateway_admin.js').read_text()
    old=""" try {csrf=(await api('/admin/sso','POST',{})).csrf;await load();}
 catch {$('#login').hidden=false;msg('No se pudo validar RelNets ID. Recarga para reintentar o usa la recuperación local.',true);}"""
    new=""" if(new URLSearchParams(location.search).get('legacy')==='1'){
"""+old+"""
 return;
 }
 if(sessionStorage.getItem('rnid-redirect') && Date.now()-Number(sessionStorage.getItem('rnid-redirect'))<15000){
 $('#login').hidden=false;msg('No se pudo abrir la sesión. Usa la recuperación local o vuelve a intentar.',true);return;
 }
 sessionStorage.setItem('rnid-redirect',String(Date.now()));
 location.replace('/admin/oidc/start');"""
    if src.count(old)!=1:
        raise HTTPException(503)
    return Response(src.replace(old,new).replace("location.replace('/cdn-cgi/access/logout')","location.replace('https://auth.relnets.com/realms/auth-relnets/protocol/openid-connect/logout?client_id=relnets-aeris-web')"),media_type='application/javascript')
