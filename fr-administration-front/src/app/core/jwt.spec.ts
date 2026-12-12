import { makeJwt } from '../../testing/jwt-helper';
import { decodeJwt, isExpired } from './jwt';

describe('jwt', () => {
  it('décode le payload d’un token', () => {
    const token = makeJwt({ username: 3, exp: 2000000000 });
    expect(decodeJwt(token)).toEqual({ username: 3, exp: 2000000000 });
  });

  it('renvoie null pour un token invalide', () => {
    expect(decodeJwt('pas-un-jwt')).toBeNull();
    expect(decodeJwt('a.b.c')).toBeNull();
  });

  it('détecte un token expiré', () => {
    expect(isExpired({ username: 1, exp: 100 }, 200_000)).toBe(true);
    expect(isExpired({ username: 1, exp: 300 }, 200_000)).toBe(false);
    expect(isExpired({ username: 1 })).toBe(false);
  });
});
