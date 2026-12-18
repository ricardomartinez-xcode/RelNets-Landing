import type Keycloak from 'keycloak-js';

export const REDIRECT_URI = 'https://relnets.com/gestion-comercial';
let session: Promise<Keycloak> | undefined;
export function commercialSso(): Promise<Keycloak> {
  session ??= (async () => {
    const { default: Keycloak } = await import('keycloak-js');
    const kc = new Keycloak({
      url: 'https://sso.relnets.com',
      realm: 'relnets-commercial',
      clientId: 'relnets-commercial-web',
    });
    await kc.init({ pkceMethod: 'S256', checkLoginIframe: false, redirectUri: REDIRECT_URI, responseMode: 'fragment' });
    return kc;
  })().catch(error => { session = undefined; throw error; });
  return session;
}
