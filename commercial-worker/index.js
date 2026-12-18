import {notifyPending} from './notifications.js';
import {authMode, authorizeOidc} from './auth.js';
const services = ['web','citas','automatizacion','sistemas','ia','diseno','otro'];
const states = ['recibida','revision','propuesta','aceptada','cerrada'];
const origins = new Set(['https://relnets.com','https://www.relnets.com']);
const encoder = new TextEncoder();
async function hash(value) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))), b=>b.toString(16).padStart(2,'0')).join('');
}
function equal(a,b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff=0; for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function reply(data,status,origin) {
  return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(origins.has(origin)?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization'}:{})}});
}
async function limited(env,req,kind,max) {
  const now=Math.floor(Date.now()/1000), hour=Math.floor(now/3600);
  const key=await hash(env.RATE_SECRET+'|'+(req.headers.get('CF-Connecting-IP')||'unknown')+'|'+kind+'|'+hour);
  const row=await env.DB.prepare('INSERT INTO rate_limits(bucket,count,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count').bind(key,(hour+2)*3600).first();
  return row.count>max;
}
function clean(v,max){return typeof v==='string'&&v.trim().length<=max?v.trim():null;}
async function body(req) {
  if (!(req.headers.get('content-type')||'').startsWith('application/json')) throw new Error('body');
  const reader=req.body?.getReader(); if(!reader)throw new Error('body');
  let size=0; const chunks=[]; while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>12000){await reader.cancel();throw new Error('body');}chunks.push(value);}
  const data=new Uint8Array(size);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength;}
  const result=JSON.parse(new TextDecoder().decode(data));if(!result||typeof result!=='object'||Array.isArray(result))throw new Error('body');return result;
}
const worker = {
 async scheduled(event,env){await env.DB.prepare('DELETE FROM rate_limits WHERE expires < ?').bind(Math.floor(Date.now()/1000)).run();await notifyPending(env);},
 async fetch(req,env,ctx){
  const origin=req.headers.get('Origin')||'';
  const path=new URL(req.url).pathname;
  const send=(d,s=200)=>reply(d,s,origin);
  if(!origins.has(origin)) return send({error:'Origen no autorizado'},403);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600','Vary':'Origin'}});
  if(req.method!=='POST')return send({error:'Método no permitido'},405);
  const mode=authMode(env);
  const ready=Boolean(env.DB&&env.RATE_SECRET);
  if(path==='/health')return send({ready,authMode:mode,adminReady:mode!=='disabled',notificationConfigured:Boolean(env.SALES_EMAIL&&env.NOTIFICATION_TO)});
  if(!ready)return send({error:'Servicio no disponible'},503);
  try{
   if(path==='/requests'){
    if(await limited(env,req,'create',8))return send({error:'Demasiadas solicitudes. Intenta más tarde.'},429);
    const b=await body(req); const name=clean(b.name,100),email=clean(b.email,180),company=clean(b.company??'',100),description=clean(b.description,2500);
    if(b.website||b.consent!==true||!name||!email||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||company===null||!description||description.length<15||!services.includes(b.service))return send({error:'Revisa los campos y acepta el aviso de privacidad.'},400);
    const id=crypto.randomUUID(),token=crypto.randomUUID()+crypto.randomUUID();
    await env.DB.batch([
     env.DB.prepare('INSERT INTO requests(id,token_hash,name,email,company,service,description) VALUES (?,?,?,?,?,?,?)').bind(id,await hash(token),name,email,company,b.service,description),
     env.DB.prepare('INSERT INTO request_notifications(request_id) VALUES (?)').bind(id)
    ]);
    if(env.SALES_EMAIL&&env.NOTIFICATION_TO&&ctx?.waitUntil)ctx.waitUntil(notifyPending(env).catch(()=>{}));
    return send({id,token,status:'recibida'},201);
   }
   if(path==='/track'){
    if(await limited(env,req,'track',40))return send({error:'Demasiados intentos.'},429);
    const b=await body(req); if(typeof b.id!=='string'||b.id.length!==36||typeof b.token!=='string'||b.token.length!==72)return send({error:'Referencia o clave incorrectas.'},404);
    const row=await env.DB.prepare('SELECT token_hash,status,service,created_at,updated_at,note FROM requests WHERE id=?').bind(b.id).first();
    if(!row||!equal(row.token_hash,await hash(b.token)))return send({error:'Referencia o clave incorrectas.'},404);
    return send({status:row.status,service:row.service,created_at:row.created_at,updated_at:row.updated_at,note:row.note});
   }
   if(path.startsWith('/admin/')){
    if(mode==='disabled')return send({error:'Gestión administrativa no habilitada'},503);
    if(await limited(env,req,'admin',120))return send({error:'Demasiados intentos.'},429);
    const authorized=mode==='keycloak'?await authorizeOidc(req.headers.get('Authorization')):equal(req.headers.get('Authorization'),'Bearer '+env.ADMIN_TOKEN);
    if(!authorized)return send({error:'Acceso no autorizado'},401);
    const b=await body(req);
    if(path==='/admin/list'){
     const offset=Number.isInteger(b.offset)&&b.offset>=0?Math.min(b.offset,100000):0;
     const rows=await env.DB.prepare(`SELECT requests.id,requests.created_at,requests.updated_at,name,email,company,service,description,requests.status,note,COALESCE(request_notifications.status,'pending') AS notification_status FROM requests LEFT JOIN request_notifications ON requests.id=request_notifications.request_id ORDER BY requests.created_at DESC,requests.id DESC LIMIT 51 OFFSET ?`).bind(offset).all();
     return send({items:rows.results.slice(0,50),more:rows.results.length>50});
    }
    if(path==='/admin/update'){
     const note=clean(b.note,1500);if(typeof b.id!=='string'||b.id.length!==36||!states.includes(b.status)||note===null)return send({error:'Datos inválidos'},400);
     const result=await env.DB.prepare("UPDATE requests SET status=?,note=?,updated_at=datetime('now') WHERE id=?").bind(b.status,note,b.id).run();
     return result.meta.changes?send({ok:true}):send({error:'No encontrada'},404);
    }
   }
   return send({error:'Ruta no encontrada'},404);
  }catch(error){if(error instanceof SyntaxError||error.message==='body')return send({error:'Solicitud inválida'},400);return send({error:'No pudimos procesar la solicitud. Intenta más tarde.'},500);}
 }
};

export default worker;
