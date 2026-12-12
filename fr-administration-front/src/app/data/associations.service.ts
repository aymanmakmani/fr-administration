import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api';
import { Association } from '../core/models';

/** Accès HTTP aux endpoints /associations du backend. */
@Injectable({ providedIn: 'root' })
export class AssociationsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/associations`;

  /** Chaque association contient déjà ses membres et leur rôle (AssociationDTO). */
  getAll(): Observable<Association[]> {
    return this.http.get<Association[]>(this.url);
  }
}
