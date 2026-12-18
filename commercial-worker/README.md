# API comercial de RelNets
Cloudflare Worker con base de datos D1 separada. El sitio público se publica en Vercel.

## Estado y activación
El registro público requiere RATE_SECRET y D1. Los endpoints administrativos permanecen bloqueados hasta configurar ADMIN_TOKEN o Keycloak. Sin RATE_SECRET, el formulario conserva el correo como alternativa.
Modo transitorio: ADMIN_TOKEN y RATE_SECRET, independientes y aleatorios, al menos 32 bytes. Configurarlos mediante la sección Secrets del Worker o la entrada interactiva de Wrangler. Custodiar sus valores en el Vault autorizado; no incluirlos en el código, variables NEXT_PUBLIC, archivos de texto o registros.

## Modo Keycloak (preferido)
Crear un realm nuevo y separado, relnets-commercial, en https://sso.relnets.com. No modificar master ni los realms de otros servicios. El archivo keycloak/relnets-commercial-realm.json es una plantilla de importación sin usuarios ni secretos. En la consola de administración, usar Create realm > Resource file, solo si el realm no existe. Revisar los roles y probar emisión de tokens antes de habilitar la API. Crear una cuenta administrativa nominativa, asignar exclusivamente el rol commercial-admin del cliente API y configurar MFA. No se ha importado esta plantilla en el servidor activo.
1. Crear el cliente OIDC público relnets-commercial-web: Standard Flow habilitado, PKCE S256 obligatorio, Direct Access Grants e Implicit Flow deshabilitados, Client Authentication deshabilitada. Redirect URI exacta y post-logout redirect URI: https://relnets.com/gestion-comercial. Web Origins: https://relnets.com. Sin comodines.
2. Crear el cliente relnets-commercial-api, sin flujos de autenticación interactivos, y el rol de cliente commercial-admin. Asignar el rol únicamente a administradores autorizados.
3. Añadir al cliente web un mapper Audience explícito que incluya relnets-commercial-api en access tokens, y asegurar que el scope de roles emita resource_access.relnets-commercial-api.roles. Desactivar Full Scope Allowed y limitar los roles permitidos a los necesarios.
4. Configurar tokens de acceso de cinco minutos, firma RS256 y requerir MFA para los administradores según política.
5. Confirmar issuer, JWKS y cliente. Añadir la variable no secreta OIDC_ISSUER=https://sso.relnets.com/realms/relnets-commercial al Worker; conservar RATE_SECRET como secreto. Registrar la variable en el bloque vars de la configuración de despliegue tras la comprobación del realm para que futuros deploys no reviertan el modo.
6. Desplegar el Worker. El modo Keycloak prevalece sobre ADMIN_TOKEN: el token administrativo anterior deja de ser aceptado. Retirarlo solo después de confirmar el nuevo acceso.
7. Probar desde /gestion-comercial con una cuenta autorizada y otra sin rol. Verificar rechazo de tokens caducados, con audiencia incorrecta y de otros realms. El frontend utiliza el adaptador oficial Keycloak y guarda los tokens únicamente en memoria.

## Verificación
POST /health con Origin https://relnets.com y cuerpo JSON {}. Debe devolver ready:true y authMode:keycloak cuando esté configurado. Esta comprobación confirma configuración local, no que Keycloak permita iniciar sesión; validar el flujo completo por separado.
Ejecutar npm test, npm run lint y npm run build desde la raíz antes de publicar. Para desplegar la API, usar Wrangler con --config commercial-worker/wrangler.jsonc.

Las solicitudes y sus avisos se registran de forma atómica en D1. Para activar los avisos, configura NOTIFICATION_TO con un destino verificado en Cloudflare Email Service y utiliza el binding send_email SALES_EMAIL restringido al remitente notificaciones@relnets.com. Sin binding los avisos permanecen pendientes. El correo contiene solo el folio y enlace administrativo; nunca la clave ni los datos del cliente. Los fallos quedan registrados; los resultados inciertos no se reenvían automáticamente. No hay pagos ni carga de documentos. Establecer una política de retención y respaldos antes de ampliar el tratamiento de datos. No introducir material confidencial en mensajes visibles al cliente.


### Destino de los avisos

Configura `NOTIFICATION_TO` como secreto del Worker con una dirección de destino **verificada en Cloudflare Email Service**. El binding `SALES_EMAIL` conserva la lista de remitentes autorizados y la cuenta de Cloudflare aplica restricciones de destinatarios según el plan. La dirección pública comercial se mantiene como `sales@relnets.com` independientemente del buzón interno al que llegan las alertas. No pongas direcciones privadas en el repositorio.

Ejemplo para actualizar el destino sin mostrar el valor en registros (sustituye el valor localmente):

`printf '%s' "$NOTIFICATION_TO" | npx wrangler secret put NOTIFICATION_TO --config commercial-worker/wrangler.jsonc`

El indicador `notificationConfigured` en `/health` solo confirma que existen los bindings, **no** confirma entregabilidad. La columna `notification_status` del panel y el registro de errores en D1 muestran el resultado de cada intento.

Para cambiar las alertas directamente a `sales@relnets.com`, primero habilita un plan de envío a direcciones no verificadas o verifica ese destino en Cloudflare. Conserva la cola y no reintentes automáticamente los estados de resultado incierto.
