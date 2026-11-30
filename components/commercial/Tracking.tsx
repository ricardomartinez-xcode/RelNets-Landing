'use client';
import {useState} from 'react';
import {commercialRequest,statusLabels} from '@/lib/commercial';
import s from './commercial.module.css';
type Result={status:keyof typeof statusLabels;note:string;updated_at:string};
export function Tracking(){const [result,setResult]=useState<Result|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);setBusy(true);setError('');setResult(null);try{setResult(await commercialRequest<Result>('/track',{id:String(f.get('id')).trim(),token:String(f.get('token')).trim()}));}catch(e){setError(e instanceof Error?e.message:'No se pudo consultar.');}finally{setBusy(false)}}
return <div className={s.stack}><form className={s.form} onSubmit={submit}><label>Referencia<input name="id" required maxLength={36} autoComplete="off"/></label><label>Clave de seguimiento<input name="token" required maxLength={72} type="password" autoComplete="off"/></label><button className={s.action} disabled={busy}>{busy?'Consultando…':'Consultar estado'}</button><p className={s.feedback} role="status">{error}</p></form>{result&&<section className={s.panel} aria-live="polite"><span className={s.badge}>{statusLabels[result.status]}</span><h2>Estado de tu solicitud</h2><p>Actualización: {result.updated_at} UTC</p><p>{result.note||'Aún no hay un mensaje adicional.'}</p></section>}</div>}
