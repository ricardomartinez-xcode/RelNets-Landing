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

## Migración de aplicaciones del 29 de diciembre

Account en producción ea4a6621-5a12-4108-8031-b65483855091 y preview 19172918-729e-48a2-9545-cfe83cbeda8a. La lista de aplicaciones se genera por usuario y espacio con destinos permitidos. Se importaron dos referencias en el espacio personal, verificando la identidad activa de Mail en oidc_identities y el rol commercial-admin en Keycloak. Son una instantánea para navegación. Mail y Comercial mantienen la autorización efectiva. Si cambia el acceso, actualizar revoked_at también en la referencia correspondiente. Falta automatizar la conciliación. No usar el catálogo como permiso administrativo.

Pruebas de Account en ambos dominios con usuario sin espacios, salida, protección de origen y eliminación. El catálogo se probó localmente con dos destinos válidos y uno desconocido. Revertir la interfaz a la versión previa de Account 1a63a153-e99c-4c0a-aef6-4955064d964b y marcar revocadas las dos referencias importadas si se revierte el catálogo. La rama principal sigue intacta.

### Aeris · 29 de diciembre de 2026, 21 UTC

La revisión activa es sso-agents29. El panel en 8782 y el proxy en 8778 conservan sus procesos. La prueba de propiedad se recibió a las 10:29 UTC y se contrastó con ambos sujetos vigentes en Hermes y D1. Account incluye la referencia de Aeris en el espacio personal. El permiso efectivo depende de la identidad habilitada en PostgreSQL y del cliente owner-panel.

El ingreso del propietario produjo admin.rnid.login a las 21:46:56 UTC. La pantalla adicional correspondía al proveedor del realm aeris configurado en Access. El flujo normal ahora usa solo auth-relnets. La regla 32812e436a9a4e7da351c61719498016 redirige la raíz a /admin/. La aplicación de Access eacfaceb-089b-4d3d-9b07-2c71c43daf88 delega exclusivamente /admin al control OIDC del origen. La versión 5 del túnel enruta /admin y /recovery al servicio local en 127.0.0.1:18789. No ampliar esa excepción. El Worker de prueba está fuera de ruta.

El servicio relnets-aeris-id usa /opt/relnets-aeris-id y el adaptador del release sso-agents29. Validar el código del panel al cambiar PYTHONPATH. La configuración privada rnid-owner.env contiene AERIS_VERIFIED_OWNER_SUB y AERIS_KEYCLOAK_OWNER. El acceso ordinario valida el sujeto central, las sesiones de PostgreSQL y los permisos del propietario. La sesión dura como máximo cinco minutos. /recovery exige Access del propietario y contraseña local. La ruta de consentimiento y los agentes conservan su autenticación. No se ha probado la contraseña personal de recuperación.

Pruebas. Ejecutar test_panel.py y test_direct.py con gateway-venv. Para test_surface.py usar el mismo PYTHONPATH del servicio y un sujeto ficticio solo en el proceso de pruebas. check-denial.sh recorre el dominio público, comprueba el emisor y rechaza una cuenta temporal. El monitor actualizado verifica destino OIDC, PKCE, rechazo anónimo y Access en recuperación y consentimiento.

Reversión en orden. Retirar la excepción de Access del panel y verificar primero el 302 a Access. Retirar la redirección de raíz. Restaurar solo la regla de ingreso modificada según ~/rnid-single-2149/tunnel.json y recuperar panel.py y monitor.py del mismo respaldo si coinciden las versiones. Reiniciar únicamente relnets-aeris-id. Preservar la configuración concurrente y no reiniciar el orquestador.
