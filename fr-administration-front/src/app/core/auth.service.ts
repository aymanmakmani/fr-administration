import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { API_URL } from './api';
import { decodeJwt, isExpired } from './jwt';
import { LoginResponse } from './models';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(TokenStorageService);
  private readonly router = inject(Router);

  /** Le JWT courant (ou null) : un signal, donc les templates se mettent à jour tout seuls. */
  readonly token = signal<string | null>(this.storage.getToken());

  /** Id de l'utilisateur connecté, lu dans le JWT. */
  readonly currentUserId = computed<number | null>(() => {
    const token = this.token();
    const payload = token ? decodeJwt(token) : null;
    return payload ? Number(payload.username) : null;
  });

  /** Connecté = on a un token lisible et non expiré. */
  isLogged(): boolean {
    const token = this.token();
    const payload = token ? decodeJwt(token) : null;
    return payload !== null && !isExpired(payload);
  }

  /** Le backend n'a pas de champ "username" : le username, c'est l'id de l'utilisateur. */
  login(userId: number | string, password: string): Observable<void> {
    return this.http
      .post<LoginResponse>(`${API_URL}/auth/login`, { username: String(userId), password })
      .pipe(
        tap((response) => {
          this.storage.save(response.access_token);
          this.token.set(response.access_token);
        }),
        map(() => undefined),
      );
  }

  logout(redirect = true): void {
    this.storage.clear();
    this.token.set(null);
    if (redirect) {
      void this.router.navigateByUrl('/login');
    }
  }
}
