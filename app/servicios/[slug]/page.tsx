import Link from 'next/link';
import {notFound} from 'next/navigation';
import {services} from '@/lib/commercial';
import s from '@/components/commercial/commercial.module.css';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return services.map(x=>({slug:x.slug}))}
export async function generateMetadata({params}:Props){const {slug}=await params;const x=services.find(v=>v.slug===slug);return x?{title:x.title+' | RelNets',description:x.description}:{}}
export default async function Page({params}:Props){const {slug}=await params;const x=services.find(v=>v.slug===slug);if(!x)notFound();return <main className={s.page}><Link className={s.breadcrumb} href="/servicios">← Todos los servicios</Link><p className={s.kicker}>Solución {x.icon}</p><h1>{x.title}</h1><p className={s.lead}>{x.description}</p><div className={s.split}><section className={s.panel}><h2>Qué podemos construir</h2><ul>{x.features.map(f=><li key={f}>{f}</li>)}</ul></section><section className={s.panel}><h2>Para quién es</h2><p>{x.audience}</p><p>El alcance, los entregables y el presupuesto se acuerdan antes del desarrollo.</p></section></div><div className={s.actions}><Link className={s.action} href={'/contacto?servicio='+x.slug}>Cotizar este servicio</Link><Link className={s.secondary} href="/proyectos">Explorar proyectos</Link></div></main>}
