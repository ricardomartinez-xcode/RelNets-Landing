import requests,json,sys,shlex,pathlib
base='http://127.0.0.1:18080'
spec=json.load(sys.stdin)
assert spec['clientId'] in ('relnets-account-web','relnets-account-preview','relnets-aeris-web')
secret=shlex.split(pathlib.Path('services/pscv-sso/auth-migration-admin.env').read_text().strip().split('=',1)[1])[0]
r=requests.post(base+'/realms/master/protocol/openid-connect/token',data=dict(grant_type='client_credentials',client_id='relnets-migration-temp-admin',client_secret=secret),timeout=8,allow_redirects=False)
print('service',r.status_code)
r.raise_for_status()
s=requests.Session()
s.headers.update(Authorization='Bearer '+r.json()['access_token'])
url=base+'/admin/realms/auth-relnets/clients'
def lookup():
    r=s.get(url,params={'clientId':spec['clientId']},timeout=8,allow_redirects=False)
    r.raise_for_status()
    return r.json()
if not lookup():
    r=s.post(url,json=spec,timeout=8,allow_redirects=False)
    print('create',r.status_code)
    r.raise_for_status()
actual,=lookup()
print('differences',[k for k,v in spec.items() if k!='attributes' and actual.get(k)!=v])
print('PKCE',actual['attributes'].get('pkce.code.challenge.method'))
