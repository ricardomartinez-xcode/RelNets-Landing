import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../commercial-worker/index.js';
const origin='https://relnets.com';
function fixture(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync('commercial-worker/schema.sql','utf8'));
 const DB={prepare(sql){return{bind(...args){return{async first(){return db.prepare(sql).get(...args)},async all(){return{results:db.prepare(sql).all(...args)}},async run(){const result=db.prepare(sql).run(...args);return{meta:{changes:result.changes}}}}}}}};
 const env={DB,ADMIN_TOKEN:'fixture-admin-only',RATE_SECRET:'fixture-rate-only'};
 async function call(path,data={},options={}){const response=await worker.fetch(new Request(origin+path,{method:'POST',headers:{Origin:options.origin||origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...(options.token?{Authorization:'Bearer '+options.token}:{})},body:JSON.stringify(data)}),options.env||env);return{status:response.status,body:await response.json()}}
 return {db,env,call};
}
const valid={name:'Prueba ficticia',email:'test@example.invalid',company:'',service:'web',description:'Descripción ficticia de prueba.',consent:true};
test('commercial API fails closed without configured secrets and rejects foreign origins',async()=>{const {call,env}=fixture();assert.equal((await call('/requests',valid,{env:{DB:env.DB}})).status,503);assert.equal((await call('/requests',valid,{origin:'https://example.invalid'})).status,403);assert.equal((await call('/health',{}, {env:{DB:env.DB}})).body.ready,false)});
test('real SQLite: create, track, authorize, list, update; never exposes tracking hash',async()=>{const {call,db,env}=fixture();assert.equal((await call('/requests',{...valid,consent:false})).status,400);assert.equal((await call('/requests',{...valid,website:'spam'})).status,400);const created=await call('/requests',valid);assert.equal(created.status,201);const {id,token}=created.body;assert.notEqual(db.prepare('SELECT token_hash FROM requests WHERE id=?').get(id).token_hash,token);assert.equal((await call('/track',{id,token:'x'.repeat(72)})).status,404);assert.equal((await call('/track',{id,token})).body.status,'recibida');assert.equal((await call('/admin/list')).status,401);const listed=await call('/admin/list',{}, {token:env.ADMIN_TOKEN});assert.equal(listed.body.items.length,1);assert.equal('token_hash' in listed.body.items[0],false);assert.equal((await call('/admin/update',{id,status:'revision',note:'En análisis'},{token:env.ADMIN_TOKEN})).status,200);const tracked=await call('/track',{id,token});assert.equal(tracked.body.status,'revision');assert.equal(tracked.body.note,'En análisis');assert.equal('email' in tracked.body,false);});
test('rate limit enforces a maximum per bucket',async()=>{const {call}=fixture();for(let i=0;i<8;i++)assert.equal((await call('/requests',valid)).status,201);assert.equal((await call('/requests',valid)).status,429);});
