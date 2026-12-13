export interface MemberDraft {
  idUser: number;
  role: string;
}

export interface RoleChanges {
  toCreate: MemberDraft[];
  toUpdate: MemberDraft[];
  /** ids des utilisateurs dont le rôle doit être supprimé */
  toRemove: number[];
}

/**
 * Compare les rôles qui existaient avant l'édition avec la liste de membres saisie
 * et dit quelles requêtes /roles envoyer.
 *
 * @param initial idUser -> nom du rôle existant, ou null si le membre n'avait pas encore de rôle.
 *                Un utilisateur absent de la Map n'était pas membre.
 */
export function diffRoles(
  initial: ReadonlyMap<number, string | null>,
  current: MemberDraft[],
): RoleChanges {
  const changes: RoleChanges = { toCreate: [], toUpdate: [], toRemove: [] };
  const currentIds = new Set(current.map((member) => member.idUser));

  for (const member of current) {
    const previous = initial.get(member.idUser);
    if (previous === undefined || previous === null) {
      changes.toCreate.push(member);
    } else if (previous !== member.role) {
      changes.toUpdate.push(member);
    }
  }

  for (const [idUser, role] of initial) {
    if (!currentIds.has(idUser) && role !== null) {
      changes.toRemove.push(idUser);
    }
  }

  return changes;
}
