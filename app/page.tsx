import Image from 'next/image';
import Link from 'next/link';
import { services as catalog } from '@/lib/commercial';
import { PublicAdSlot } from '@/components/monetization/PublicAdSlot';
import styles from './page.module.css';
import ServiceExplorer from '@/components/interactive/ServiceExplorer';
import QuoteBuilder from '@/components/interactive/QuoteBuilder';
import QuoteLink from '@/components/interactive/QuoteLink';

const CONTACT = 'mailto:sales@relnets.com?subject=Quiero%20un%20proyecto%20digital';
const services = [
  { number: '01', icon: '↗', title: 'Sitios web profesionales', text: 'Páginas rápidas, adaptables y preparadas para convertir visitas en consultas, clientes y ventas.', tags: ['Diseño responsive', 'SEO técnico', 'Analítica'] },
  { number: '02', icon: '◷', title: 'Citas y reservaciones', text: 'Permite que tus clientes consulten disponibilidad, reserven y reciban confirmaciones sin depender de mensajes manuales.', tags: ['Agenda en línea', 'Notificaciones', 'Panel administrativo'] },
  { number: '03', icon: '⌘', title: 'Automatización de procesos', text: 'Conecta formularios, hojas de cálculo, correo y herramientas para reducir tareas repetitivas y errores operativos.', tags: ['Flujos de trabajo', 'Integraciones', 'Reportes'] },
  { number: '04', icon: '▦', title: 'Sistemas administrativos', text: 'Herramientas a la medida para organizar operaciones, usuarios, documentos, inventarios y seguimiento.', tags: ['Paneles internos', 'Roles y permisos', 'Datos centralizados'] },
  { number: '05', icon: '✳', title: 'Chatbots y asistentes IA', text: 'Asistentes que responden preguntas frecuentes, orientan a tus clientes y apoyan procesos con límites definidos.', tags: ['Atención 24/7', 'Base de conocimiento', 'Escalamiento humano'] },
  { number: '06', icon: '◈', title: 'Diseño digital', text: 'Identidad visual y piezas digitales consistentes para comunicar mejor tu marca en todos tus canales.', tags: ['Identidad visual', 'Material comercial', 'UI / UX'] },
];
const steps = [
  ['01', 'Te escuchamos', 'Conocemos tu negocio, el problema y el resultado que necesitas.'],
  ['02', 'Diseñamos la solución', 'Definimos alcance, experiencia, tiempos y una propuesta clara.'],
  ['03', 'Desarrollamos y validamos', 'Construimos contigo, probamos los flujos y ajustamos antes de publicar.'],
  ['04', 'Lanzamos y acompañamos', 'Publicamos, medimos y podemos seguir mejorando tu solución.'],
];
const examples = [
  { label: 'Presencia digital', title: 'Una web que trabaja por tu negocio', text: 'Explica tus servicios, genera confianza y facilita que tus clientes den el siguiente paso.', className: 'web' },
  { label: 'Gestión de citas', title: 'Reservas sin perseguir mensajes', text: 'Centraliza horarios, solicitudes y confirmaciones en una experiencia sencilla.', className: 'booking' },
  { label: 'Operación inteligente', title: 'Menos tareas repetidas. Más control.', text: 'Automatiza actividades y consulta la información que necesitas desde un solo lugar.', className: 'ops' },
];

export default function Home() {
  return <main className={styles.page}>
    <section className={styles.hero} id="inicio">
      <div className={styles.shell}>
        <div className={styles.heroTopline}><span className={styles.pulse} /> SOLUCIONES DIGITALES PARA NEGOCIOS EN MÉXICO</div>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Ingeniería de software · Diseño · Automatización</p>
            <h1>Tecnología que <span>hace avanzar</span> tu negocio.</h1>
            <p className={styles.heroLead}>Diseñamos sitios web, sistemas y automatizaciones que simplifican tu operación, mejoran la experiencia de tus clientes y te ayudan a crecer.</p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/contacto">Cuéntanos tu proyecto <span aria-hidden="true">↗</span></Link>
              <a className={styles.secondary} href="#explorar">Explorar soluciones</a>
            </div>
            <div className={styles.heroProof}><span>Diseño centrado en las personas</span><i /> <span>Tecnología útil y escalable</span></div>
          </div>
          <div className={styles.heroVisual} aria-label="Accesos rápidos a soluciones digitales">
            <div className={styles.visualHalo} />
            <div className={styles.visualCard}>
              <div className={styles.visualHeader}><span className={styles.windowDots}><i /><i /><i /></span><span>relnets.com / soluciones</span><span className={styles.live}>Explora</span></div>
              <div className={styles.visualBody}>
                <div className={styles.visualBrand}><Image src="/relnets-mark.svg" alt="" width={46} height={46} /><div><strong>RelNets</strong><small>Ideas conectadas con resultados</small></div></div>
                <div className={styles.visualHeadline}>¿Qué necesitas<br /><b>resolver hoy?</b></div>
                <p className={styles.visualIntro}>Elige una solución y configura tu proyecto.</p>
                <div className={styles.visualTiles}><QuoteLink index={0}>Sitios web <b>↗</b></QuoteLink><QuoteLink index={1}>Citas <b>↗</b></QuoteLink><QuoteLink index={2}>Automatización <b>↗</b></QuoteLink><QuoteLink index={3}>Sistemas <b>↗</b></QuoteLink><QuoteLink index={4}>Inteligencia artificial <b>↗</b></QuoteLink><QuoteLink index={5}>Diseño digital <b>↗</b></QuoteLink></div>
                <a className={styles.visualAction} href="#explorar">Ver todas las soluciones <b>↗</b></a>
              </div>
            </div>
            <div className={`${styles.floatCard} ${styles.floatOne}`}><span className={styles.floatIcon}>✓</span><div><b>Procesos más simples</b><small>Menos trabajo manual</small></div></div>
            <div className={`${styles.floatCard} ${styles.floatTwo}`}><span className={styles.floatIcon}>↗</span><div><b>Experiencias claras</b><small>En cualquier dispositivo</small></div></div>
            <div className={styles.visualOrb} />
          </div>
        </div>
        <div className={styles.heroFoot}><span>ESTRATEGIA</span><b>+</b><span>DISEÑO</span><b>+</b><span>DESARROLLO</span><b>+</b><span>ACOMPAÑAMIENTO</span></div>
      </div>
    </section>

    <section className={styles.intro}>
      <div className={styles.shell + ' ' + styles.introGrid}>
        <p className={styles.sectionTag}>TECNOLOGÍA CON PROPÓSITO</p>
        <div><h2>No se trata de tener más tecnología. <span>Se trata de resolver mejor.</span></h2><p>Un sitio que no convierte, una agenda que depende de mensajes o procesos que viven en hojas sueltas consumen tiempo. En RelNets transformamos esas necesidades en herramientas digitales claras, útiles y listas para evolucionar.</p></div>
      </div>
    </section>

    <section className={styles.interactiveSolutions} id="explorar">
      <div className={styles.shell}><div className={styles.sectionHeading}><div><p className={styles.sectionTag}>EXPLORA A TU RITMO</p><h2>Encuentra la solución<br /><span>que necesitas.</span></h2></div><p>Selecciona una categoría y descubre cómo podemos transformar una necesidad en una herramienta concreta.</p></div><ServiceExplorer /></div>
    </section>

    <section className={styles.services} id="servicios">
      <div className={styles.shell}>
        <div className={styles.sectionHeading}><div><p className={styles.sectionTag}>LO QUE PODEMOS HACER</p><h2>Soluciones para cada etapa<br /><span>de tu negocio.</span></h2></div><p>Desde tu primera página web hasta sistemas que conectan toda tu operación. Empezamos por lo que necesitas y construimos a partir de ahí.</p></div>
        <div className={styles.serviceGrid}>{services.map((service, index) => <article className={styles.serviceCard} key={service.number}><div className={styles.serviceTop}><span className={styles.serviceIcon}>{service.icon}</span><span className={styles.serviceNumber}>{service.number}</span></div><h3>{service.title}</h3><p>{service.text}</p><div className={styles.tags}>{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div><Link href={`/servicios/${catalog[index].slug}`}>Conocer servicio <b>↗</b></Link></article>)}</div>
      </div>
    </section>

    <section className={styles.showcase} id="proyectos">
      <div className={styles.shell}>
        <div className={styles.sectionHeading}><div><p className={styles.sectionTag}>EJEMPLOS DE SOLUCIONES</p><h2>La tecnología debe sentirse<br /><span>simple desde el primer clic.</span></h2></div><p>Diseñamos experiencias para que tus clientes encuentren lo que buscan y tu equipo tenga más control de lo que sucede detrás.</p></div>
        <div className={styles.exampleGrid}>{examples.map((example, index) => <article className={styles.exampleCard} key={example.label}><div className={`${styles.exampleVisual} ${styles[example.className]}`}><div className={styles.exampleBrowser}><span /><span /><span /></div>{index === 0 ? <div className={styles.webMock}><b>Tu marca<br /><em>en línea.</em></b><i /><i /><span>Conoce más ↗</span></div> : index === 1 ? <div className={styles.calendarMock}><div><b>Agenda</b><small>Selecciona un horario</small></div><div className={styles.calendarDays}><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>9:00</span><span>10:30</span><span>12:00</span><span>15:00</span></div></div> : <div className={styles.workflowMock}><span>Solicitud recibida</span><b>↓</b><span>Proceso automático</span><b>↓</b><span>Confirmación enviada ✓</span></div>}</div><div className={styles.exampleText}><span>{example.label}</span><h3>{example.title}</h3><p>{example.text}</p></div></article>)}</div>
        <p className={styles.disclaimer}>Representaciones conceptuales de tipos de proyectos; el alcance y las funciones se definen para cada cliente.</p><Link className={styles.textLink} href="/proyectos">Ver portafolio de proyectos →</Link>
      </div>
    </section>

    <section className={styles.process} id="proceso">
      <div className={styles.shell}>
        <div className={styles.sectionHeading}><div><p className={styles.sectionTag}>ASÍ TRABAJAMOS</p><h2>Un proceso claro.<br /><span>De principio a lanzamiento.</span></h2></div><p>Sabes qué estamos construyendo, por qué y cuál es el siguiente paso. Sin tecnicismos innecesarios ni sorpresas en el camino.</p></div>
        <div className={styles.steps}>{steps.map(([number,title,description]) => <article className={styles.step} key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      </div>
    </section>

    <section className={styles.audience}>
      <div className={styles.shell + ' ' + styles.audienceGrid}><div><p className={styles.sectionTag}>HECHO PARA AVANZAR</p><h2>Tu negocio es único.<br /><span>Tu solución también.</span></h2><p>Trabajamos con emprendedores, profesionales y equipos que quieren mejorar cómo se presentan, atienden y operan.</p><a className={styles.textLink} href="#configurador">Cuéntanos qué necesitas <b>↗</b></a></div><div className={styles.audienceList}><div><b>01</b><span>Emprendimientos y pequeñas empresas</span><i>↗</i></div><div><b>02</b><span>Consultorios y profesionales independientes</span><i>↗</i></div><div><b>03</b><span>Comercios y servicios locales</span><i>↗</i></div><div><b>04</b><span>Equipos que necesitan procesos a medida</span><i>↗</i></div></div></div>
    </section>

    <section className={styles.pricing} id="cotizar">
      <div className={styles.shell + ' ' + styles.pricingInner}><div><p className={styles.sectionTag}>PROPUESTA A TU MEDIDA</p><h2>El proyecto correcto empieza con <span>una buena conversación.</span></h2><p>Cada negocio tiene objetivos y procesos distintos. Revisamos lo que necesitas y preparamos una propuesta con alcance, entregables, tiempos y costos definidos antes de comenzar.</p><ul><li>Alcance y prioridades por escrito</li><li>Costos transparentes antes de iniciar</li><li>Opciones de soporte y evolución</li></ul><Link className={styles.primary} href="/contacto">Solicitar una cotización <span>↗</span></Link></div><div className={styles.quoteCard}><span className={styles.quoteMark}>“</span><p>Cuéntanos qué te gustaría mejorar. Nosotros te ayudamos a encontrar el camino digital más conveniente.</p><div><Image src="/relnets-mark.svg" alt="" width={38} height={38}/><span><b>RelNets</b><small>Soluciones digitales</small></span></div></div></div>
    </section>

    <section className={styles.configurator} id="configurador"><div className={styles.shell}><div className={styles.sectionHeading}><div><p className={styles.sectionTag}>CONFIGURADOR INTERACTIVO</p><h2>Dale forma a tu proyecto<br /><span>desde la primera idea.</span></h2></div><p>Selecciona el tipo de solución, define el alcance y comparte el contexto. Con esa información prepararemos una propuesta clara y ajustada a tu negocio.</p></div><QuoteBuilder /></div></section>

    <section className={styles.adBand} aria-label="Espacio para patrocinadores"><div className={styles.shell}><div><span>CONTENIDO Y RECURSOS</span><p>Próximamente, guías y herramientas para impulsar tu negocio.</p></div><PublicAdSlot surface="public_landing" format="contextual_ad" placement="home-resources" consent="unknown"/></div></section>

    <section className={styles.finalCta} id="contacto"><div className={styles.shell}><Image src="/relnets-mark.svg" alt="" width={64} height={64}/><p className={styles.sectionTag}>EL SIGUIENTE PASO ES TUYO</p><h2>¿Qué te gustaría <span>hacer posible?</span></h2><p>Hablemos de tu idea y convirtámosla en una solución digital útil para tu negocio.</p><a className={styles.primary} href={CONTACT}>Iniciar conversación <span>↗</span></a></div></section>
  </main>;
}
