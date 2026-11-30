'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ThemeControl } from '../theme/ThemeControl';
import styles from './PublicShell.module.css';

const links = [
  ['/#servicios', 'Servicios'],
  ['/#proyectos', 'Soluciones'],
  ['/#proceso', 'Proceso'],
  ['/FAQs', 'Preguntas frecuentes'],
] as const;

export function PublicNav() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return <div className={styles.navigation}>
    <button ref={trigger} type="button" className={styles.menuToggle} aria-expanded={open} aria-controls="public-navigation" onClick={() => setOpen(!open)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{open ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}</svg><span>{open ? 'Cerrar' : 'Menú'}</span>
    </button>
    <nav id="public-navigation" className={styles.nav} data-open={open} aria-label="Navegación principal">
      {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      <a href="https://app.relnets.com" className={styles.portal} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>Portal de clientes <span aria-hidden="true">↗</span></a>
      <ThemeControl />
      <Link className={styles.primary} href="/#configurador" onClick={() => setOpen(false)}>Cotizar proyecto <span aria-hidden="true">↗</span></Link>
    </nav>
  </div>;
}
