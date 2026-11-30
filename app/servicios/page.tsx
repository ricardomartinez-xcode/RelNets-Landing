import Link from 'next/link';
import {services} from '@/lib/commercial';
import s from '@/components/commercial/commercial.module.css';
export const metadata={title:'Servicios | RelNets'};
export default function Page(){return <main className={s.page}><span className={s.kicker}>Capacidades de RelNets</span><h1>Soluciones digitales para cada necesidad.</h1><p className={s.lead}>Explora nuestros servicios y elige una solución según los objetivos de tu negocio.</p><div className={s.grid}>{services.map(x=><article className={s.card} key={x.slug}><span className={s.number}>{x.icon}</span><h2>{x.title}</h2><p>{x.description}</p><ul>{x.features.map(f=><li key={f}>{f}</li>)}</ul><Link className={s.secondary} href={'/servicios/'+x.slug}>Conocer servicio →</Link></article>)}</div><Link className={s.action} href="/contacto">Solicitar una propuesta</Link></main>}
