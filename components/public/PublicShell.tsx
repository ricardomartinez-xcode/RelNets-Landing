import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './PublicShell.module.css';

const CONTACT = 'mailto:sales@relnets.com?subject=Quiero%20un%20proyecto%20digital';

export function PublicShell({ children }: { children: ReactNode }) {
  return <div className={styles.shell}>
    <header className={styles.header}><div className={styles.inner}>
      <Link href="/" className={styles.brand} aria-label="RelNets, inicio"><Image className={styles.brandLogo} src="/relnets-mark.svg" alt="" width={52} height={52} priority/><span className={styles.brandCopy}><strong>RelNets</strong><small>Soluciones digitales</small></span></Link>
      <nav className={styles.nav} aria-label="Navegación principal"><Link href="/#servicios">Servicios</Link><Link href="/#proyectos">Soluciones</Link><Link href="/#proceso">Cómo trabajamos</Link><Link href="/#cotizar">Cotizar</Link><a href="https://app.relnets.com" target="_blank" rel="noreferrer">Portal</a><a className={styles.primary} href={CONTACT}>Hablemos <span>↗</span></a></nav>
    </div></header>
    {children}
    <footer className={styles.footer}><div className={styles.footerMain}>
      <div className={styles.footerBrand}><Link href="/"><Image src="/relnets-mark.svg" alt="RelNets" width={48} height={48}/></Link><div><strong>RelNets</strong><p>Soluciones digitales que conectan ideas con resultados.</p></div></div>
      <div className={styles.footerColumn}><b>Explora</b><Link href="/#servicios">Servicios</Link><Link href="/#proyectos">Soluciones</Link><Link href="/#proceso">Proceso</Link></div>
      <div className={styles.footerColumn}><b>Contacto</b><a href={CONTACT}>Solicitar cotización</a><a href="https://app.relnets.com" target="_blank" rel="noreferrer">Portal RelNets</a></div>
      <div className={styles.footerColumn}><b>Información</b><Link href="/privacy">Privacidad</Link><Link href="/terms">Términos y condiciones</Link></div>
    </div><div className={styles.footerBottom}><span>© {new Date().getFullYear()} RelNets. Todos los derechos reservados.</span><span>Diseño y tecnología con propósito.</span></div></footer>
  </div>;
}
