import Link from 'next/link';
import s from '@/components/commercial/commercial.module.css';
export const metadata={title:'Proyectos | RelNets'};
const projects=[
 {name:'NeuroAtlas 3D',type:'Educación · visualización',description:'Atlas interactivo de neuroanatomía y objetos 3D para aprendizaje.',url:'https://neuroatlas-3d.vercel.app',label:'Explorar aplicación'},
 {name:'CyberControl',type:'Software · administración',description:'Sistema de control de sesiones y administración de equipos informáticos.',url:'https://github.com/ricardomartinez-xcode/CyberControl',label:'Consultar repositorio público'},
 {name:'RelNets',type:'Web · experiencia digital',description:'Portal comercial con catálogo de soluciones, temas adaptables y configuración de proyectos.',url:'/',label:'Explorar sitio'}
];
export default function Page(){return <main className={s.page}><span className={s.kicker}>Portafolio</span><h1>Proyectos y productos tecnológicos.</h1><p className={s.lead}>Una selección de desarrollos con presencia pública. Cada solución responde a una necesidad distinta; no se presentan métricas ni resultados comerciales no verificados.</p><div className={s.grid}>{projects.map(x=><article className={s.card} key={x.name}><span className={s.kicker}>{x.type}</span><h2>{x.name}</h2><p>{x.description}</p><a className={s.secondary} href={x.url} rel="noreferrer">{x.label} →</a></article>)}</div><div className={s.actions}><Link className={s.action} href="/contacto">Conversemos sobre tu proyecto</Link><Link className={s.secondary} href="/demostraciones">Prueba demostraciones</Link></div></main>}
