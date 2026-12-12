/** Fabrique un faux JWT (header.payload.signature) pour les tests. */
export function makeJwt(payload: Record<string, unknown>): string {
  const encode = (value: unknown) =>
    btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

/** JWT valide pour l'utilisateur donné (expire dans 1 heure). */
export function validJwt(userId: number): string {
  return makeJwt({ username: userId, exp: Math.floor(Date.now() / 1000) + 3600 });
}

/** JWT déjà expiré. */
export function expiredJwt(userId: number): string {
  return makeJwt({ username: userId, exp: Math.floor(Date.now() / 1000) - 10 });
}
