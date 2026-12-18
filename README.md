# RelNets
Sitio comercial y catálogo de soluciones digitales. Next.js, React, TypeScript y Node.js 24.

## Desarrollo
```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
```

## Producción
- Código: https://github.com/ricardomartinez-xcode/RelNets-Landing, rama main.
- Frontend canónico: https://vercel.com/ricardos-s-proyects/landing, dominio https://relnets.com.
- Segundo proyecto de Vercel: https://vercel.com/re-lead/relead-landing. Recibe los mismos commits. No retirar hasta verificar dominios y dependencias con acceso a la organización correspondiente.
- API: Cloudflare Worker relnets-commercial-api, desplegada de forma independiente con commercial-worker/wrangler.jsonc.
- Base de datos: D1 relnets-commercial. No comparte datos con otras aplicaciones.
- app.relnets.com es una aplicación independiente.

El push a main dispara el despliegue de Next.js en Vercel. Los cambios del Worker requieren un despliegue de su propia configuración. Los scripts OpenNext de la raíz se conservan por compatibilidad; no son la ruta canónica de producción y no deben ejecutarse contra dominios anteriores.

Consulta commercial-worker/README.md para activación, configuración de Keycloak y validación de la API. Nunca almacenes credenciales en Git.
