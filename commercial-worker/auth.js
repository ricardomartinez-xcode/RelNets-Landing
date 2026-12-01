import { createRemoteJWKSet, jwtVerify } from 'jose';

export const ISSUER = 'https://sso.relnets.com/realms/relnets-commercial';
export const CLIENT = 'relnets-commercial-web';
export const AUDIENCE = 'relnets-commercial-api';
const ROLE = 'commercial-admin';
let remoteKeys;

export function authMode(env) {
  if (env.OIDC_ISSUER !== undefined) {
    return env.OIDC_ISSUER === ISSUER ? 'keycloak' : 'disabled';
  }
  return env.ADMIN_TOKEN ? 'token' : 'disabled';
}

export async function verifyCommercialToken(token, keys) {
  const { payload } = await jwtVerify(token, keys, {
    issuer: ISSUER,
    audience: AUDIENCE,
    algorithms: ['RS256'],
    requiredClaims: ['exp', 'iat', 'sub'],
    maxTokenAge: '10m',
    clockTolerance: 5
  });
  return payload.typ === 'Bearer' &&
    payload.azp === CLIENT &&
    Array.isArray(payload.resource_access?.[AUDIENCE]?.roles) &&
    payload.resource_access[AUDIENCE].roles.includes(ROLE);
}

export async function authorizeOidc(header) {
  if (typeof header !== 'string' || !header.startsWith('Bearer ') || header.length > 16000) return false;
  try {
    remoteKeys ??= createRemoteJWKSet(new URL(ISSUER + '/protocol/openid-connect/certs'), { timeoutDuration: 4000 });
    return await verifyCommercialToken(header.slice(7), remoteKeys);
  } catch { return false; }
}
