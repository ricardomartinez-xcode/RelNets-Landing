import Link from 'next/link';
import {Demos} from '@/components/commercial/Demos';
import s from '@/components/commercial/commercial.module.css';
export const metadata={title:'Demostraciones | RelNets'};
export default function Page(){return <main className={s.page}><span className={s.kicker}>Laboratorio interactivo</span><h1>Prueba nuestras soluciones.</h1><p className={s.lead}>Explora experiencias de ejemplo sin crear cuentas, compartir información personal ni contratar servicios.</p><Demos/><div className={s.actions}><Link className={s.action} href="/contacto">Diseñar una solución a mi medida</Link><Link className={s.secondary} href="/servicios">Ver servicios</Link></div></main>}
