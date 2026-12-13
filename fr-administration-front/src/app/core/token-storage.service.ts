import { Injectable } from '@angular/core';

const TOKEN_KEY = 'token';

/** Sauvegarde le JWT dans le localStorage du navigateur . */
@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  save(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
  }
}
