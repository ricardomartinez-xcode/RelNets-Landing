#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
check=$(cat register.py; cat <<'PY'
import requests,secrets,html,re
browser=requests.Session()
r=browser.get("https://aeris.relnets.com/",timeout=12)
assert all(x.url.startswith('https://aeris.relnets.com/') for x in r.history)
assert r.url.startswith('https://auth.relnets.com/realms/auth-relnets/protocol/openid-connect/auth?')
PY
sed -n '6,16p' portal-smoke.py
cat <<'PY'
    r=browser.post(action,data=dict(username=name,password=pw),allow_redirects=False,timeout=12)
    assert r.status_code==302 and r.headers['Location'].startswith(spec['redirectUris'][0]+'?')
    r=browser.get(r.headers['Location'],allow_redirects=False,timeout=18)
    print('Nonowner callback',r.status_code)
    assert r.status_code==403 and 'set-cookie' not in r.headers and r.json()['detail']=='Access denied'
finally:
    assert s.delete(users+'/'+uid,timeout=10).status_code==204
    print('removed',s.get(users+'/'+uid,timeout=10).status_code)
PY
)
ssh -o BatchMode=yes -i ~/.ssh/atenea_hermes_ed25519 ubuntu@100.70.240.35 "python3 -c $(printf %q "$check")" < aeris/client.json
