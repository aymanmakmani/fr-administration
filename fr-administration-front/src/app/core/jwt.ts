export interface JwtPayload {
  /** Le backend met l'id de l'utilisateur dans le champ "username". */
  username: number | string;
  iat?: number;
  exp?: number;
}

/** Décode la partie "payload" d'un JWT (sans vérifier la signature : c'est le rôle du backend). */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const part = token.split('.')[1];
    if (!part) {
      return null;
    }
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded)) as JwtPayload;
  } catch {
    return null;
  }
}

/** Vrai si le champ "exp" (en secondes) est dépassé. */
export function isExpired(payload: JwtPayload, nowMs: number = Date.now()): boolean {
  return payload.exp !== undefined && payload.exp * 1000 <= nowMs;
}
