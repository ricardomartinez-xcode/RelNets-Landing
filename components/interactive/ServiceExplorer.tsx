'use client';

import { useState } from 'react';
import styles from './interactive.module.css';

type Service = {
  name: string;
  headline: string;
  description: string;
  benefit: string;
  symbol: string;
};

const services: Service[] = [
  {
    name: 'Sitios web',
    headline: 'Presencia, ventas y posicionamiento',
    description: 'Diseño responsive, SEO, formularios, contenido y analítica.',
    benefit: 'Una web que explica lo que haces y facilita que te contacten.',
    symbol: '◉',
  },
  {
    name: 'Citas y reservaciones',
    headline: 'Agenda y atención sin fricción',
    description: 'Disponibilidad, confirmaciones, recordatorios y panel de control.',
    benefit: 'Reduce el intercambio manual de mensajes y organiza tu agenda.',
    symbol: '◷',
  },
  {
    name: 'Automatización',
    headline: 'Conecta tareas y herramientas',
    description: 'Integraciones, avisos, flujos, formularios y reportes.',
    benefit: 'Elimina pasos repetitivos para que tu equipo se concentre en lo importante.',
    symbol: '⌘',
  },
  {
    name: 'Sistemas administrativos',
    headline: 'Operación centralizada',
    description: 'Paneles, usuarios, permisos, inventarios y registros.',
    benefit: 'Organiza información y procesos de acuerdo con tu operación.',
    symbol: '▦',
  },
  {
    name: 'Asistentes IA',
    headline: 'Atención y soporte inteligente',
    description: 'Preguntas frecuentes, fuentes controladas y escalamiento humano.',
    benefit: 'Asistencia útil con límites, revisión y reglas de seguridad.',
    symbol: '✳',
  },
  {
    name: 'Diseño digital',
    headline: 'Marca y experiencia',
    description: 'Identidad, diseño UI/UX, materiales y comunicación.',
    benefit: 'Haz que tu marca sea consistente y fácil de reconocer.',
    symbol: '◈',
  },
];

export default function ServiceExplorer() {
  const [active, setActive] = useState(0);
  const selected = services[active];

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const lastIndex = services.length - 1;
    let nextIndex = active;

    if (event.key === 'ArrowRight') nextIndex = active === lastIndex ? 0 : active + 1;
    else if (event.key === 'ArrowLeft') nextIndex = active === 0 ? lastIndex : active - 1;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = lastIndex;
    else return;

    event.preventDefault();
    setActive(nextIndex);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  const contactUrl = `mailto:sales@relnets.com?subject=${encodeURIComponent(
    `Quiero información: ${selected.name}`,
  )}&body=${encodeURIComponent(
    `Me interesa: ${selected.name}.\n\nQuiero conocer opciones y cotización.`,
  )}`;

  return (
    <div className={styles.explorer}>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Explorar soluciones"
        onKeyDown={handleTabKeyDown}
      >
        {services.map((service, index) => (
          <button
            key={service.name}
            id={`service-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls="service-panel"
            tabIndex={active === index ? 0 : -1}
            className={active === index ? styles.activeTab : ''}
            onClick={() => setActive(index)}
          >
            <span aria-hidden="true">{service.symbol}</span>
            {service.name}
            <small>{String(index + 1).padStart(2, '0')}</small>
          </button>
        ))}
      </div>

      <div
        className={styles.detail}
        id="service-panel"
        role="tabpanel"
        aria-labelledby={`service-tab-${active}`}
        tabIndex={0}
      >
        <span className={styles.detailIcon} aria-hidden="true">
          {selected.symbol}
        </span>
        <div>
          <p className={styles.detailKicker}>
            SOLUCIÓN {String(active + 1).padStart(2, '0')}
          </p>
          <h3>{selected.headline}</h3>
          <p>{selected.description}</p>
          <blockquote>{selected.benefit}</blockquote>
          <a href={contactUrl}>Explorar esta solución ↗</a>
        </div>
      </div>
    </div>
  );
}
