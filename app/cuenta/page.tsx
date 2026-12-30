import styles from './account.module.css';

export const metadata = { title: 'Mi cuenta | RelNets', robots: { index: false } };
const base = 'https://auth.relnets.com/realms/auth-relnets/account/';
const settings = [
  ['Datos personales', 'Consulta tu nombre y correo electrónico.', 'https://account.relnets.com/'],
  ['Seguridad', 'Gestiona tu contraseña y métodos de acceso.', base + 'account-security/signing-in'],
  ['Dispositivos', 'Revisa y cierra sesiones abiertas.', base + 'account-security/device-activity'],
  ['Cuentas vinculadas', 'Administra tus conexiones con otros proveedores.', base + 'account-security/linked-accounts'],
  ['Permisos de aplicaciones', 'Revisa qué aplicaciones tienen acceso a tus datos.', base + 'applications'],
];

export default function Account() {
  return <section className={styles.panel}>
    <header><strong>RelNets ID</strong><h1>Mi cuenta</h1>
      <p>Para consultar o cambiar tus datos, inicia sesión cuando RelNets ID te lo solicite.</p>
    </header>
    <nav aria-label="Configuración de cuenta">
      {settings.map(([title, detail, url]) => <a key={title} href={url} referrerPolicy="no-referrer">
        <span aria-hidden="true">↗</span><b>{title}</b><small>{detail}</small>
      </a>)}
    </nav>
    <h2>Aplicaciones</h2>
    <nav aria-label="Aplicaciones">
      <a href="https://app.relnets.com/"><span aria-hidden="true">↗</span><b>PSCV-ROOM</b><small>Entrar al aula virtual</small></a>
      <a href="https://mail.relnets.com/"><span aria-hidden="true">↗</span><b>RelNets Mail</b><small>Abrir el correo</small></a>
    </nav>
  </section>;
}
