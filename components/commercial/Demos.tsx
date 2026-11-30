'use client';
import {useState} from 'react';
import s from './commercial.module.css';
const slots=['09:00','10:30','12:00','15:00','16:30'];
const stages=['Solicitud recibida','Validación de datos','Registro administrativo','Confirmación preparada'];
export function Demos(){
 const [time,setTime]=useState(''),[booked,setBooked]=useState(false),[step,setStep]=useState(0);
 return <div className={s.split}><section className={s.panel}><span className={s.kicker}>01 · Agenda</span><h2>Reservación de ejemplo</h2><p>Selecciona un horario ficticio y confirma la cita para conocer la experiencia.</p><div className={s.actions}>{slots.map(t=><button type="button" key={t} aria-pressed={time===t} className={time===t?s.action:s.secondary} onClick={()=>{setTime(t);setBooked(false)}}>{t}</button>)}</div><button className={s.action} disabled={!time||booked} onClick={()=>setBooked(true)}>Confirmar horario</button>{booked&&<p role="status" className={s.feedback}>Cita de demostración confirmada a las {time}. No se registró una cita real.</p>}</section><section className={s.panel}><span className={s.kicker}>02 · Automatización</span><h2>Flujo de trabajo</h2><p>Simula cómo una solicitud puede atravesar diferentes etapas de un proceso.</p><ol>{stages.map((x,i)=><li key={x}><span className={i<step?s.badge:undefined}>{x}{i<step?' · Completado':''}</span></li>)}</ol><div className={s.actions}><button className={s.action} disabled={step===stages.length} onClick={()=>setStep(x=>x+1)}>Ejecutar siguiente paso</button><button className={s.secondary} onClick={()=>setStep(0)}>Reiniciar</button></div><p role="status">{step===stages.length?'Simulación completada. No se enviaron datos ni mensajes.':step+' de '+stages.length+' pasos completados.'}</p></section></div>
}
