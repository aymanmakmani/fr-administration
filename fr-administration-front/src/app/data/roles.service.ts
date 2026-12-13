import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api';
import { Role, RoleInput } from '../core/models';

/** Accès HTTP aux endpoints /roles du backend (clé composite : idUser + idAssociation). */
@Injectable({ providedIn: 'root' })
export class RolesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/roles`;

  getAll(): Observable<Role[]> {
    return this.http.get<Role[]>(this.url);
  }

  create(input: RoleInput): Observable<Role> {
    return this.http.post<Role>(this.url, input);
  }

  update(idUser: number, idAssociation: number, name: string): Observable<Role> {
    return this.http.put<Role>(`${this.url}/${idUser}/${idAssociation}`, { name });
  }

  remove(idUser: number, idAssociation: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.url}/${idUser}/${idAssociation}`);
  }
}
