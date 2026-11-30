import {Tracking} from '@/components/commercial/Tracking';
import s from '@/components/commercial/commercial.module.css';
export const metadata={title:'Seguimiento | RelNets',robots:{index:false,follow:false}};
export default function Page(){return <main className={s.page}><span className={s.kicker}>Atención comercial</span><h1>Consulta tu solicitud.</h1><p className={s.lead}>Introduce la referencia y la clave que recibiste al registrar tu proyecto.</p><div className={s.panel}><Tracking/></div></main>}
