'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { FocusEvent, KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ThemeControl } from '../theme/ThemeControl';
import styles from './PublicShell.module.css';

const links = [
  ['/servicios', 'Servicios'],
  ['/proyectos', 'Proyectos'],
  ['/seguimiento', 'Seguimiento'],
  ['/soporte', 'Ayuda'],
] as const;

export function PublicNav() {
  const [open, setOpen] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (!open) return;
    const dismissOnOutsidePress = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || navigation.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', dismissOnOutsidePress);
    return () => document.removeEventListener('pointerdown', dismissOnOutsidePress);
  }, [open]);

  function handleNavigationKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const toggle = trigger.current;
    if (!open || event.key !== 'Escape' || !toggle?.getClientRects().length) return;
    event.preventDefault();
    setOpen(false);
    toggle.focus();
  }

  function handleNavigationBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  return <div ref={navigation} className={styles.navigation} onKeyDown={handleNavigationKeyDown} onBlur={handleNavigationBlur}>
    <button ref={trigger} type="button" className={styles.menuToggle} aria-expanded={open} aria-controls="public-navigation" onClick={() => setOpen(!open)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{open ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}</svg><span>{open ? 'Cerrar' : 'Menú'}</span>
    </button>
    <nav id="public-navigation" className={styles.nav} data-open={open} aria-label="Navegación principal">
      {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      <a href="https://app.relnets.com" className={styles.portal} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>Portal de clientes <span aria-hidden="true">↗</span></a>
      <ThemeControl />
      <Link className={styles.primary} href="/contacto" onClick={() => setOpen(false)}>Cotizar proyecto <span aria-hidden="true">↗</span></Link>
    </nav>
  </div>;
}
