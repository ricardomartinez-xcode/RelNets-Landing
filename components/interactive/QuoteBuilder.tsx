'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {services} from '@/lib/commercial';
import styles from './interactive.module.css';

const projectTypes = [
  'Sitio web',
  'Citas / reservaciones',
  'Automatización',
  'Sistema administrativo',
  'Chatbot / IA',
  'Diseño digital',
];

const scopeLevels = ['Esencial', 'Intermedio', 'Avanzado'];
const extras = [
  'Contenido y SEO inicial',
  'Integraciones externas',
  'Mantenimiento / soporte',
];

export default function QuoteBuilder() {
  const [projectType, setProjectType] = useState(0);
  const [scopeLevel, setScopeLevel] = useState(0);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [context, setContext] = useState('');

  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => {
    const selectService = (event: Event) => {
      const index = (event as CustomEvent<unknown>).detail;
      if (typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < projectTypes.length) setProjectType(index);
    };
    window.addEventListener('relnets:quote-service', selectService);
    return () => window.removeEventListener('relnets:quote-service', selectService);
  }, []);
  const body = useMemo(() => [
      'Hola, quiero solicitar una propuesta para un proyecto digital.',
      '',
      `Tipo de proyecto: ${projectTypes[projectType]}`,
      `Alcance aproximado: ${scopeLevels[scopeLevel]}`,
      `Complementos: ${selectedExtras.length ? selectedExtras.join(', ') : 'Sin seleccionar'}`,
      '',
      'Contexto y objetivo:',
      context.trim() || 'Pendiente de definir.',
    ].join('\n'), [projectType, scopeLevel, selectedExtras, context]);

  const emailHref = `mailto:sales@relnets.com?subject=${encodeURIComponent(
      'Solicitud de propuesta RelNets',
    )}&body=${encodeURIComponent(body)}`;
  async function copySummary() {
    try { await navigator.clipboard.writeText(body); setCopyStatus('Resumen copiado.'); }
    catch { setCopyStatus('No se pudo copiar automáticamente. Selecciona y copia el resumen disponible debajo.'); }
  }

  function toggleExtra(extra: string) {
    setSelectedExtras((current) =>
      current.includes(extra)
        ? current.filter((item) => item !== extra)
        : [...current, extra],
    );
  }

  function resetBuilder() {
    setProjectType(0);
    setScopeLevel(0);
    setSelectedExtras([]);
    setContext('');
    setCopyStatus('');
  }

  return (
    <div className={styles.quoteBuilder}>
      <div className={styles.quoteSteps}>
        <fieldset>
          <legend>01 · ¿Qué necesitas?</legend>
          <div className={styles.choiceGrid}>
            {projectTypes.map((type, index) => (
              <button
                key={type}
                type="button"
                aria-pressed={projectType === index}
                className={projectType === index ? styles.selected : ''}
                onClick={() => setProjectType(index)}
              >
                {type}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>02 · Alcance aproximado</legend>
          <div className={styles.levels}>
            {scopeLevels.map((level, index) => (
              <button
                key={level}
                type="button"
                aria-pressed={scopeLevel === index}
                className={scopeLevel === index ? styles.selected : ''}
                onClick={() => setScopeLevel(index)}
              >
                {level}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>03 · ¿Qué más te sería útil?</legend>
          {extras.map((extra) => (
            <label className={styles.check} key={extra}>
              <input
                type="checkbox"
                checked={selectedExtras.includes(extra)}
                onChange={() => toggleExtra(extra)}
              />
              {extra}
            </label>
          ))}
        </fieldset>

        <div className={styles.contextField}>
          <label htmlFor="project-context">04 · Cuéntanos brevemente sobre tu idea (opcional)</label>
          <textarea
            id="project-context"
            value={context}
            onChange={(event) => setContext(event.target.value)}
            placeholder="¿Qué necesitas resolver o mejorar en tu negocio?"
            rows={4}
            maxLength={600}
          />
          <small>{context.length}/600 caracteres</small>
        </div>
      </div>

      <aside className={styles.estimate} aria-live="polite">
        <span>RESUMEN DE TU PROYECTO</span>
        <strong>{projectTypes[projectType]}</strong>
        <div className={styles.summaryLine}>
          <span>Alcance</span>
          <b>{scopeLevels[scopeLevel]}</b>
        </div>
        <div className={styles.summaryLine}>
          <span>Complementos</span>
          <b>{selectedExtras.length || 'Ninguno'}</b>
        </div>
        <p>
          No se calcula un precio automático. Revisaremos objetivos, funcionalidades e
          integraciones para preparar una propuesta clara y ajustada al proyecto.
        </p>
        <Link href={`/contacto?servicio=${services[projectType].slug}`} onClick={()=>{try{sessionStorage.setItem('relnets-quote-draft',body)}catch{}}}>Registrar solicitud en RelNets ↗</Link><a href={emailHref}>Solicitar propuesta formal por correo ↗</a>
        <button type="button" className={styles.copyButton} onClick={copySummary}>Copiar resumen del proyecto</button>
        <p role="status">{copyStatus}</p>
        <details className={styles.summaryDetails}><summary>Ver texto para enviar manualmente</summary><textarea readOnly value={body} aria-label="Resumen del proyecto" rows={7}/><p>Correo: <a className={styles.emailText} href="mailto:sales@relnets.com">sales@relnets.com</a></p></details>
        <button className={styles.reset} type="button" onClick={resetBuilder}>
          Reiniciar configurador
        </button>
      </aside>
    </div>
  );
}
