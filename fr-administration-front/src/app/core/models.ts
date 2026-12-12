/** Types TypeScript qui reflètent les données renvoyées par le backend NestJS. */

export interface User {
  id: number;
  lastname: string;
  firstname: string;
  age: number;
}

/** Corps de POST /users */
export interface UserInput {
  firstname: string;
  lastname: string;
  age: number;
  password: string;
}

/** Corps de PUT /users/:id (tous les champs sont optionnels). */
export type UserUpdate = Partial<UserInput>;

/** Membre tel que renvoyé dans AssociationDTO (sans id). */
export interface Member {
  name: string;
  firstname: string;
  age: number;
  role: string;
}

/** AssociationDTO renvoyé par GET /associations et GET /associations/:id */
export interface Association {
  id: number;
  name: string;
  members: Member[];
}

export interface AssociationInput {
  name: string;
  idUsers: number[];
}

/** Rôle d'un utilisateur dans une association (clé composite idUser + idAssociation). */
export interface Role {
  idUser: number;
  idAssociation: number;
  name: string;
}

export interface RoleInput {
  name: string;
  idUser: number;
  idAssociation: number;
}

/** Procès-verbal d'assemblée générale. */
export interface Minute {
  id: number;
  date: string;
  content: string;
  voters: User[];
}

export interface MinuteInput {
  content: string;
  idVoters: number[];
  date: string;
  idAssociation: number;
}

export interface LoginResponse {
  access_token: string;
}
