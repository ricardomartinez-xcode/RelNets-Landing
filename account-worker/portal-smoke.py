import urllib.parse
import requests,secrets,html,re,sys
origin='https://'+sys.argv[1]+'.relnets.com'
browser=requests.Session()
r=browser.get(origin+'/',timeout=12)
assert r.url.startswith('https://auth.relnets.com/realms/auth-relnets/protocol/openid-connect/auth?')
action=html.unescape(re.search(r'<form[^>]*id="kc-form-login"[^>]*action="([^"]+)',r.text)[1])
assert action.startswith('https://auth.relnets.com/realms/auth-relnets/login-actions/')
users=base+'/admin/realms/auth-relnets/users'
name='rnid-test-'+secrets.token_hex(6)
pw=secrets.token_urlsafe(32)+'aA1!'
created=s.post(users,json=dict(username=name,email=name+'@example.invalid',firstName='Test',lastName='Account',enabled=True,emailVerified=True,credentials=[dict(type='password',value=pw,temporary=False)]),timeout=10)
print('temporary user',created.status_code)
assert created.status_code==201
uid=created.headers['Location'].split('/')[-1]
try:
    r=browser.post(action,data=dict(username=name,password=pw),timeout=15)
    print([(x.status_code,x.url.split('?')[0]) for x in [*r.history,r]])
    print(len(r.content),r.headers.get("Content-Type"),list(urllib.parse.parse_qs(urllib.parse.urlsplit(r.url).query)),r.headers.get("cf-mitigated"))
    assert r.url==origin+'/' and 'Mis espacios' in r.text and 'Aún no tienes espacios' in r.text
    assert browser.post(origin+'/salir',headers={'Origin':'https://example.invalid'},timeout=10).status_code==403
    assert browser.post(origin+'/salir',headers={'Origin':origin},timeout=10).status_code==200
    assert browser.get(origin+'/',allow_redirects=False,timeout=10).status_code==303
    print('Portal, isolation, CSRF and logout OK')
finally:
    assert s.delete(users+'/'+uid,timeout=10).status_code==204
    print('removed',s.get(users+'/'+uid,timeout=10).status_code)
