# RelNets Account · 29 de diciembre de 2026

Producción en https://account.relnets.com con Worker relnets-id-account, versión 1a63a153-e99c-4c0a-aef6-4955064d964b y D1 relnets-id. Preview independiente en account-preview.relnets.com con relnets-account-preview. Las claves SESSION_KEY son secretos separados de Workers. No registrar valores de cookies, URLs de callback ni tokens.

## Identidad

Keycloak en Hermes 26.8.1 (etiqueta de imagen), issuer https://auth.relnets.com/realms/auth-relnets. El cliente público de client.json obliga S256 y callback exacto. register.py se ejecutó en Hermes con JSON por entrada estándar. Solo crea si falta. Eliminar la dependencia del administrador temporal al acabar la migración coordinada.

La base relnets-id-staging contiene identificadores reales. Restringir su acceso. pair.sql lee el vínculo existente y link.py importa una sola vez en una base vacía. No repetir en producción sin confirmar vigencia y procedencia. No sincroniza desvinculaciones. Google queda en Keycloak. La clave interna es users.id. Solo el issuer central abre sesiones. Consultar active_grants por usuario, espacio y aplicación en cada operación protegida. Las aplicaciones aún no consumen estas vistas.

El código revisado de Aeris sigue validando Access y correo de propietario. gateway_auth.py difiere del release current-noandroid-2612 y aeris_sso.py no figura en ese directorio. Confirmar proceso efectivo y prueba de propiedad del propietario antes de otorgar permisos. Conservar Access, MCP, master y PSCV. Mail y Comercial mantienen sus clientes.

## Validación y recuperación

Ejecutar npm ci y npm test con Node 22 y Python 3. Usar --config ./wrangler.toml en Wrangler. Migraciones 0001 y 0002 aplicadas en staging. Export previo a 0002 restaurado en SQLite con integrity_check correcto. Para recuperar, importar el respaldo privado de Astraea en una D1 nueva, aplicar 0002 y cambiar el binding tras verificar conteos. Para suspender el vínculo establecer revoked_at en la fila histórica. Para suspender el portal deshabilitar solo relnets-account-web y conservar la redirección. No borrar cuentas ni bases.

Prueba en vivo del cliente con usuario temporal eliminado. Sin PKCE se recibió redirección con error de challenge. Con S256 se verificaron formulario, contraseña, código, state, intercambio, sub de UserInfo y logout 204. El formulario mostró Google y Aeris. Pruebas locales de permisos, revocación, CSRF, sesión inválida y state incorrecto. Empaquetado sin publicación.

## Publicación y reversión

Usar -c ./production.toml para producción y -c ./wrangler.toml para preview. Las dos bases tienen las migraciones 0001 y 0002 y una correspondencia inicial verificada por realm, con UUID internos independientes. Nunca copiar sesiones entre entornos. Los usuarios sin correspondencia solo ven enlaces de cuenta nativa y la lista vacía. La pantalla personal usa la ruta raíz del tema rnid-blue. El cierre local deja activa la sesión SSO y ofrece cerrar también en Keycloak.

Validar con bash verify.sh account-preview y bash verify.sh account desde Astraea. Cada prueba necesita el cliente administrativo de migración en Hermes, crea un usuario temporal y lo elimina. Ambas pasaron login, retorno OIDC, vista sin espacios, CSRF y logout local. Comprobación de la plantilla en Chromium a 360, 768 y 1440 px sin desbordamiento. Pendientes las operaciones personales, la revocación inmediata desde Keycloak y la integración de permisos en las aplicaciones.

Para revertir el dominio, reactivar primero la regla de redirección RelNets ID - Account console (7befe71447a0461b8331fd85a2a5bdba), verificar el 302 original y retirar la ruta Worker si procede. Copia del JSON en Astraea en ~/rnid-save.55ANIO/account-rule.json. Conservar D1. No modificar Access de Aeris ni PSCV.
