import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api';
import { Association, AssociationInput, Minute, User } from '../core/models';

/** Accès HTTP aux endpoints /associations du backend. */
@Injectable({ providedIn: 'root' })
export class AssociationsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/associations`;

  /** Chaque association contient déjà ses membres et leur rôle (AssociationDTO). */
  getAll(): Observable<Association[]> {
    return this.http.get<Association[]>(this.url);
  }

  getById(id: number): Observable<Association> {
    return this.http.get<Association>(`${this.url}/${id}`);
  }

  /** Les membres avec leur id (le DTO, lui, n'expose pas l'id des membres). */
  getMembers(id: number): Observable<User[]> {
    return this.http.get<User[]>(`${this.url}/${id}/members`);
  }

  /** Procès-verbaux de l'association, triés par date (par défaut du plus récent au plus ancien). */
  getMinutes(id: number, order: 'ASC' | 'DESC' = 'DESC'): Observable<Minute[]> {
    const params = new HttpParams().set('sort', 'date').set('order', order);
    return this.http.get<Minute[]>(`${this.url}/${id}/minutes`, { params });
  }

  create(input: AssociationInput): Observable<Association> {
    return this.http.post<Association>(this.url, input);
  }

  update(id: number, input: Partial<AssociationInput>): Observable<Association> {
    return this.http.put<Association>(`${this.url}/${id}`, input);
  }

  remove(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.url}/${id}`);
  }
}
