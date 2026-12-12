import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api';
import { Role, User, UserInput, UserUpdate } from '../core/models';

/** Accès HTTP aux endpoints /users du backend. */
@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/users`;

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.url);
  }

  getById(id: number): Observable<User> {
    return this.http.get<User>(`${this.url}/${id}`);
  }

  /** Rôles de l'utilisateur : une ligne par association dont il est membre. */
  getRoles(id: number): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.url}/${id}/roles`);
  }

  create(input: UserInput): Observable<User> {
    return this.http.post<User>(this.url, input);
  }

  update(id: number, input: UserUpdate): Observable<User> {
    return this.http.put<User>(`${this.url}/${id}`, input);
  }

  remove(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.url}/${id}`);
  }
}
