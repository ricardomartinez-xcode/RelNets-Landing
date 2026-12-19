import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ISSUER,CLIENT,AUDIENCE} from '../commercial-worker/auth.js';
const realm=JSON.parse(readFileSync('commercial-worker/keycloak/relnets-commercial-realm.json','utf8'));
test('historical template isolates administration and restricts redirect and role scope',()=>{
 const web=realm.clients.find(c=>c.clientId===CLIENT);
 const api=realm.clients.find(c=>c.clientId===AUDIENCE);
 assert.equal(ISSUER.split('/').at(-1),'auth-relnets');
 assert.equal(realm.realm,'relnets-commercial'); // Historical standalone template; never import into the shared realm.
 assert.equal(realm.registrationAllowed,false);
 assert.equal(realm.accessTokenLifespan,300);
 assert.equal(web.publicClient,true);
 assert.equal(web.standardFlowEnabled,true);
 assert.equal(web.attributes['pkce.code.challenge.method'],'S256');
 assert.deepEqual(web.redirectUris,['https://relnets.com/gestion-comercial']);
 assert.deepEqual(web.webOrigins,['https://relnets.com']);
 assert.equal(web.directAccessGrantsEnabled,false);
 assert.equal(web.implicitFlowEnabled,false);
 assert.equal(web.fullScopeAllowed,false);
 assert.equal(api.bearerOnly,true);
 assert.equal(realm.roles.client[AUDIENCE][0].name,'commercial-admin');
 assert.deepEqual(realm.clientScopeMappings[AUDIENCE],[{client:CLIENT,roles:['commercial-admin']}]);
 assert.equal(web.protocolMappers.find(m=>m.protocolMapper==='oidc-audience-mapper').config['included.client.audience'],AUDIENCE);
 assert.equal(realm.users,undefined);
});
