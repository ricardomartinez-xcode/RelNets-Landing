import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateKeyPair, SignJWT } from 'jose';
import {authMode,verifyCommercialToken,ISSUER,CLIENT,AUDIENCE} from '../commercial-worker/auth.js';
const {privateKey,publicKey}=await generateKeyPair('RS256');
test('Worker config declares the shared OAuth issuer consistently',()=>{
 const config=JSON.parse(readFileSync('commercial-worker/wrangler.jsonc','utf8'));
 assert.equal(config.vars.OIDC_ISSUER,ISSUER);
});
const base={typ:'Bearer',azp:CLIENT,resource_access:{[AUDIENCE]:{roles:['commercial-admin']}}};
async function sign(claims={},opts={}){
 return new SignJWT({...base,...claims}).setProtectedHeader({alg:'RS256'}).setIssuer(opts.issuer??ISSUER).setAudience(opts.aud??AUDIENCE).setSubject('test-user').setIssuedAt().setExpirationTime(opts.exp??'5m').sign(opts.key??privateKey);
}
test('SSO is explicit and invalid issuer configuration fails closed',()=>{
 assert.equal(authMode({}),'disabled');
 assert.equal(authMode({ADMIN_TOKEN:'fixture'}),'token');
 assert.equal(authMode({OIDC_ISSUER:ISSUER,ADMIN_TOKEN:'fixture'}),'keycloak');
 assert.equal(authMode({OIDC_ISSUER:'https://example.invalid',ADMIN_TOKEN:'fixture'}),'disabled');
});
test('signed access token requires correct role, client and token type',async()=>{
 assert.equal(await verifyCommercialToken(await sign(),publicKey),true);
 for(const claim of [{resource_access:{}},{typ:'ID'},{azp:'other-client'},{resource_access:{[AUDIENCE]:{roles:['viewer']}}}]){
  assert.equal(await verifyCommercialToken(await sign(claim),publicKey),false);
 }
});
test('invalid audience, issuer, signature and expired tokens are rejected',async()=>{
 const other=await generateKeyPair('RS256');
 for(const opts of [{aud:'other-api'},{issuer:'https://example.invalid'},{exp:'0s'},{key:other.privateKey}]){
  if(opts.exp)opts.exp=Math.floor(Date.now()/1000)-60;
  await assert.rejects(async()=>verifyCommercialToken(await sign({},opts),publicKey));
 }
});
