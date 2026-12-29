#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
check=$(cat register.py; cat <<'PY'
import requests,secrets,html,re
host={'Host':'aeris.relnets.com'}
local='http://127.0.0.1:19789/admin/oidc/'
start=requests.get(local+'start',headers=host,allow_redirects=False,timeout=6)
assert start.status_code==303
browser=requests.Session()
r=browser.get(start.headers['Location'],timeout=10)
PY
sed -n '6,16p' portal-smoke.py
cat <<'PY'
    r=browser.post(action,data=dict(username=name,password=pw),allow_redirects=False,timeout=12)
    assert r.status_code==302 and r.headers['Location'].startswith(spec['redirectUris'][0]+'?')
    r=requests.get(local+'callback?'+r.headers['Location'].split('?',1)[1],
                   headers={**host,'Cookie':start.headers['Set-Cookie'].split(';')[0]},allow_redirects=False,timeout=18)
    print('Nonowner callback',r.status_code)
    assert r.status_code==403 and 'set-cookie' not in r.headers and r.json()['detail']=='Access denied'
finally:
    assert s.delete(users+'/'+uid,timeout=10).status_code==204
    print('removed',s.get(users+'/'+uid,timeout=10).status_code)
PY
)
ssh -o BatchMode=yes -o ExitOnForwardFailure=yes -R 127.0.0.1:19789:127.0.0.1:18789 -i ~/.ssh/atenea_hermes_ed25519 ubuntu@100.70.240.35 "python3 -c $(printf %q "$check")" < aeris/client.json
