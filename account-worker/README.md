# RelNets Account · 29 de diciembre de 2026

Rama de integración sobre 6ec3ef8. El dominio account.relnets.com conserva el 302 a la consola nativa. No hay ruta pública para este Worker. Elegimos Workers y D1 por el despliegue existente de Gestión Comercial y la posibilidad de validar una base aparte sin mover DNS a Vercel.

## Identidad

Keycloak en Hermes 26.8.1 (etiqueta de imagen), issuer https://auth.relnets.com/realms/auth-relnets. El cliente público de client.json obliga S256 y callback exacto. register.py se ejecutó en Hermes con JSON por entrada estándar. Solo crea si falta. Eliminar la dependencia del administrador temporal al acabar la migración coordinada.

La base relnets-id-staging contiene identificadores reales. Restringir su acceso. pair.sql lee el vínculo existente y link.py importa una sola vez en una base vacía. No repetir en producción sin confirmar vigencia y procedencia. No sincroniza desvinculaciones. Google queda en Keycloak. La clave interna es users.id. Solo el issuer central abre sesiones. Consultar active_grants por usuario, espacio y aplicación en cada operación protegida. Las aplicaciones aún no consumen estas vistas.

El código revisado de Aeris sigue validando Access y correo de propietario. gateway_auth.py difiere del release current-noandroid-2612 y aeris_sso.py no figura en ese directorio. Confirmar proceso efectivo y prueba de propiedad del propietario antes de otorgar permisos. Conservar Access, MCP, master y PSCV. Mail y Comercial mantienen sus clientes.

## Validación y recuperación

Ejecutar npm ci y npm test con Node 22 y Python 3. Usar --config ./wrangler.toml en Wrangler. Migraciones 0001 y 0002 aplicadas en staging. Export previo a 0002 restaurado en SQLite con integrity_check correcto. Para recuperar, importar el respaldo privado de Astraea en una D1 nueva, aplicar 0002 y cambiar el binding tras verificar conteos. Para suspender el vínculo establecer revoked_at en la fila histórica. Para suspender el portal deshabilitar solo relnets-account-web y conservar la redirección. No borrar cuentas ni bases.

Prueba en vivo del cliente con usuario temporal eliminado. Sin PKCE se recibió redirección con error de challenge. Con S256 se verificaron formulario, contraseña, código, state, intercambio, sub de UserInfo y logout 204. El formulario mostró Google y Aeris. Pruebas locales de permisos, revocación, CSRF, sesión inválida y state incorrecto. Empaquetado sin publicación.

Antes del corte crear SESSION_KEY de 32 bytes aleatorios en base64 en el almacén autorizado, probar BFF en dominio aislado con callback propio, verificar enlaces nativos y vistas móviles, revocación de sesiones de Keycloak, cambio de cuenta, accesibilidad y recuperación. La sesión local dura hasta cinco minutos y salir solo cierra el portal. Faltan validaciones interactivas de Google, passkeys, MFA, aplicaciones y administrador de Aeris. Microsoft y GitHub en pausa.
