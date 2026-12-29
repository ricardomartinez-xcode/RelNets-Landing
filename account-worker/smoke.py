import runpy
globals().update(runpy.run_path("register.py"))
import re,html,secrets,hashlib,base64,urllib.parse
realm='https://auth.relnets.com/realms/auth-relnets'
endpoint=realm+'/protocol/openid-connect/'
p=dict(client_id=spec['clientId'],response_type='code',scope='openid',redirect_uri=spec['redirectUris'][0],state=secrets.token_urlsafe(),nonce=secrets.token_urlsafe())
browser=requests.Session()
def start():
    return browser.get(endpoint+'auth',params=p,allow_redirects=False,timeout=10)
r=start()
print('without PKCE',r.status_code,'code_challenge' in r.text+str(r.headers.get('Location')))
v=secrets.token_urlsafe(48)
p.update(code_challenge=base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).decode().rstrip('='),code_challenge_method='S256')
r=start()
print('login',r.status_code,'kc-form-login' in r.text,re.findall('id="social-([a-z]+)"',r.text))
action=html.unescape(re.search(r'<form[^>]*id="kc-form-login"[^>]*action="([^"]+)',r.text)[1])
assert action.startswith(realm+'/login-actions/')
users=base+'/admin/realms/auth-relnets/users'
name='rnid-test-'+secrets.token_hex(6)
pw=secrets.token_urlsafe(32)+'aA1!'
created=s.post(users,json=dict(username=name,email=name+'@example.invalid',firstName='Test',lastName='Account',enabled=True,emailVerified=True,credentials=[dict(type='password',value=pw,temporary=False)]),timeout=10)
print('temporary user',created.status_code)
assert created.status_code==201
uid=created.headers['Location'].split('/')[-1]
try:
    r=browser.post(action,data=dict(username=name,password=pw),allow_redirects=False,timeout=12)
    print('login result',r.status_code)
    assert r.headers.get('Location','').startswith(p['redirect_uri']+'?')
    q=urllib.parse.parse_qs(urllib.parse.urlsplit(r.headers['Location']).query)
    assert q['state']==[p['state']]
    t=browser.post(endpoint+'token',data=dict(client_id=p['client_id'],grant_type='authorization_code',code=q['code'][0],code_verifier=v,redirect_uri=p['redirect_uri']),timeout=10)
    a=t.json()['access_token']
    info=browser.get(endpoint+'userinfo',headers={'Authorization':'Bearer '+a},timeout=10)
    assert info.json()['sub']==uid
    print('OIDC subject OK')
    print('logout',browser.post(endpoint+'logout',data=dict(client_id=p['client_id'],refresh_token=t.json()['refresh_token']),timeout=10).status_code)
finally:
    assert s.delete(users+'/'+uid,timeout=10).status_code==204
    print('removed',s.get(users+'/'+uid,timeout=10).status_code)
