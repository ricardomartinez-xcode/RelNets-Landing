import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PublicNav } from './PublicNav';
import styles from './PublicShell.module.css';

const CONTACT = 'mailto:sales@relnets.com?subject=Quiero%20un%20proyecto%20digital';

export function PublicShell({ children }: { children: ReactNode }) {
  return <div className={styles.shell}>
    <a className={styles.skip} href="#main-content">Saltar al contenido</a>
    <header className={styles.header}><div className={styles.inner}>
      <Link href="/" className={styles.brand} aria-label="RelNets, inicio"><Image className={styles.brandLogo} src="/relnets-mark.svg" alt="" width={52} height={52} priority/><span className={styles.brandCopy}><strong>RelNets</strong><small>Soluciones digitales</small></span></Link>
      <PublicNav />
    </div></header>
    <div id="main-content" tabIndex={-1}>{children}</div>
    <footer className={styles.footer}><div className={styles.footerMain}>
      <div className={styles.footerBrand}><Link href="/"><Image src="/relnets-mark.svg" alt="RelNets" width={48} height={48}/></Link><div><strong>RelNets</strong><p>Soluciones digitales que conectan ideas con resultados.</p></div></div>
      <div className={styles.footerColumn}><b>Explora</b><Link href="/servicios">Servicios</Link><Link href="/proyectos">Proyectos</Link><Link href="/demostraciones">Demostraciones</Link><Link href="/#proceso">Proceso</Link></div>
      <div className={styles.footerColumn}><b>Contacto</b><Link href="/contacto">Solicitar propuesta</Link><Link href="/seguimiento">Seguimiento</Link><a href={CONTACT}>Correo comercial</a><a href="https://app.relnets.com" target="_blank" rel="noreferrer">Portal RelNets</a></div>
      <div className={styles.footerColumn}><b>Información</b><Link href="/soporte">Centro de ayuda</Link><Link href="/FAQs">Preguntas frecuentes</Link><Link href="/privacy">Privacidad</Link><Link href="/terms">Términos y condiciones</Link></div>
    </div><div className={styles.footerBottom}><span>© {new Date().getFullYear()} RelNets. Todos los derechos reservados.</span><span>Diseño y tecnología con propósito.</span></div></footer>
  </div>;
}
