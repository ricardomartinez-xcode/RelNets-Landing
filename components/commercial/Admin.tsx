'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import type Keycloak from 'keycloak-js';
import {commercialRequest,statusLabels,services} from '@/lib/commercial';
import {commercialSso,REDIRECT_URI} from '@/lib/commercial-sso';
import s from './commercial.module.css';
type State=keyof typeof statusLabels;
type Item={id:string;name:string;email:string;company:string;service:string;description:string;status:State;note:string;created_at:string;notification_status?:string};
type Health={ready:boolean;authMode?:'keycloak'|'token'|'disabled'};

export function Admin(){
 const [token,setToken]=useState(''),[items,setItems]=useState<Item[]>([]),[logged,setLogged]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[offset,setOffset]=useState(0),[more,setMore]=useState(false);
 const [health,setHealth]=useState<Health|null>(null);
 const [ssoReady,setSsoReady]=useState(false);
 const kcRef=useRef<Keycloak|null>(null);
 const load=useCallback(async(key:string,n=0)=>{
  setBusy(true);setError('');
  try{
   const data=await commercialRequest<{items:Item[];more:boolean}>('/admin/list',{offset:n},key);
   setItems(data.items);setMore(data.more);setOffset(n);setLogged(true);
   return true;
  }catch(e){setError(e instanceof Error?e.message:'Error');setItems([]);setLogged(false);return false;}
  finally{setBusy(false)}
 },[]);
 useEffect(()=>{
  let active=true;
  const timer=window.setTimeout(()=>{if(active)setError('La conexión está tardando demasiado. Puedes volver a intentarlo.')},12000);
  commercialRequest<Health>('/health',{}).then(async h=>{
   if(!active)return;
   window.clearTimeout(timer);setError("");setHealth(h);
   if(!h.ready||h.authMode!=='keycloak')return;
   const kc=await commercialSso();
   if(!active)return;
   kcRef.current=kc;setSsoReady(true);
   if(kc.authenticated&&kc.token){await kc.updateToken(30);if(active&&kc.token)await load(kc.token)}
  }).catch(()=>{window.clearTimeout(timer);if(active)setError('No se pudo inicializar el acceso comercial.')});
  return()=>{active=false;window.clearTimeout(timer)};
 },[load]);
 async function currentToken(){
  const kc=kcRef.current;
  if(health?.authMode==='keycloak'){
   if(!kc?.authenticated)throw new Error('Inicia sesión nuevamente.');
   await kc.updateToken(30);
   if(!kc.token)throw new Error('Sesión expirada.');
   return kc.token;
  }
  return token;
 }
 async function refresh(n=offset){try{await load(await currentToken(),n)}catch{setLogged(false);setItems([]);setError('La sesión ha expirado. Inicia sesión nuevamente.')}}
 async function update(e:React.FormEvent<HTMLFormElement>,id:string){
  e.preventDefault();const f=new FormData(e.currentTarget);setBusy(true);setError('');
  try{const key=await currentToken();await commercialRequest('/admin/update',{id,status:f.get('status'),note:f.get('note')},key);if(await load(key,offset))setError('Solicitud actualizada.')}
  catch(e){setError(e instanceof Error?e.message:'Error')}
  finally{setBusy(false)}
 }
 async function login(){try{await kcRef.current?.login({redirectUri:REDIRECT_URI})}catch{setError('No se pudo iniciar sesión.')}}
 async function logout(){
  setToken('');setItems([]);setLogged(false);setError('');
  if(kcRef.current?.authenticated){try{await kcRef.current.logout({redirectUri:REDIRECT_URI})}catch{kcRef.current.clearToken();setError('La sesión local se cerró; no se pudo cerrar la sesión central.');}}
 }
 return <div className={s.stack}>
 {!health?error?<button type="button" className={s.action} onClick={()=>window.location.reload()}>Reintentar conexión</button>:<p role="status">Comprobando disponibilidad…</p>:!health.ready?<p className={s.feedback}>El registro y la administración comercial aún no están habilitados.</p>:!logged?
 health.authMode==='disabled'?<p className={s.feedback}>Las solicitudes se registran, pero el acceso administrativo todavía requiere configurar el inicio de sesión seguro.</p>:
 health.authMode==='keycloak'?<div className={s.form}><p>Accede con tu cuenta autorizada de RelNets.</p><button className={s.action} disabled={!ssoReady||busy} onClick={()=>void login()}>Iniciar sesión con RelNets</button></div>:
 <form className={s.form} onSubmit={e=>{e.preventDefault();void load(token)}}><label>Clave administrativa<input type="password" autoComplete="off" required value={token} onChange={e=>setToken(e.target.value)}/></label><button className={s.action} disabled={busy}>Acceder</button></form>:
 <><div className={s.actions}><button className={s.secondary} disabled={busy} onClick={()=>void refresh()}>Actualizar</button><button className={s.secondary} disabled={busy} onClick={()=>void logout()}>Cerrar sesión</button></div><p>{items.length} solicitudes en esta página</p><div className={s.adminList}>{items.map(item=><article key={item.id} className={s.panel}><span className={s.badge}>{statusLabels[item.status]}</span><h2>{item.name}</h2><p className={s.muted}>Aviso por correo: {({sent:"Enviado",pending:"Pendiente",sending:"En proceso",failed:"Requiere revisión"} as Record<string,string>)[item.notification_status||"pending"]||"No disponible"}</p><p>{item.company||'Sin empresa'} · {item.email} · {services.find(x=>x.slug===item.service)?.title||item.service}</p><p>{item.description}</p><p className={s.muted}>{item.created_at} UTC · {item.id}</p><form className={s.form} onSubmit={e=>void update(e,item.id)}><label>Estado<select name="status" defaultValue={item.status}>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label>Mensaje visible para el cliente<textarea name="note" rows={3} maxLength={1500} defaultValue={item.note}/></label><button className={s.action} disabled={busy}>Guardar cambios</button></form></article>)}</div><div className={s.actions}><button className={s.secondary} disabled={busy||offset===0} onClick={()=>void refresh(Math.max(0,offset-50))}>Anterior</button><button className={s.secondary} disabled={busy||!more} onClick={()=>void refresh(offset+50)}>Siguiente</button></div></>}
 <p role="status" className={s.feedback}>{error}</p></div>
}
