import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api';
import { Minute, MinuteInput } from '../core/models';

/** Accès HTTP aux endpoints /minutes (procès-verbaux) du backend. */
@Injectable({ providedIn: 'root' })
export class MinutesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/minutes`;

  create(input: MinuteInput): Observable<Minute> {
    return this.http.post<Minute>(this.url, input);
  }

  remove(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.url}/${id}`);
  }
}
