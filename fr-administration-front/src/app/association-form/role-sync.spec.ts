import { diffRoles } from './role-sync';

describe('diffRoles', () => {
  const initial = new Map<number, string | null>([
    [1, 'Président'],
    [2, 'Trésorier'],
    [3, null], // membre sans rôle enregistré
  ]);

  it('ne fait rien quand rien ne change', () => {
    const result = diffRoles(initial, [
      { idUser: 1, role: 'Président' },
      { idUser: 2, role: 'Trésorier' },
    ]);
    expect(result.toCreate).toEqual([]);
    expect(result.toUpdate).toEqual([]);
  });

  it('met à jour un rôle modifié', () => {
    const result = diffRoles(initial, [{ idUser: 1, role: 'Secrétaire' }]);
    expect(result.toUpdate).toEqual([{ idUser: 1, role: 'Secrétaire' }]);
  });

  it('crée le rôle d’un nouveau membre', () => {
    const result = diffRoles(initial, [{ idUser: 9, role: 'Membre' }]);
    expect(result.toCreate).toEqual([{ idUser: 9, role: 'Membre' }]);
  });

  it('crée le rôle d’un membre qui n’en avait pas', () => {
    const result = diffRoles(initial, [{ idUser: 3, role: 'Membre' }]);
    expect(result.toCreate).toEqual([{ idUser: 3, role: 'Membre' }]);
    expect(result.toUpdate).toEqual([]);
  });

  it('supprime le rôle d’un membre retiré (mais pas s’il n’avait pas de rôle)', () => {
    const result = diffRoles(initial, [{ idUser: 1, role: 'Président' }]);
    expect(result.toRemove).toEqual([2]); // 3 n'avait pas de rôle : rien à supprimer
  });
});
