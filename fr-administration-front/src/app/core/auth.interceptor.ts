import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';

/**
 * Intercepte toutes les requêtes HTTP :
 *  - ajoute "Authorization: Bearer <token>" quand on parle à notre backend ;
 *  - si le backend répond 401 (token expiré ou invalide), déconnecte l'utilisateur
 *    et le renvoie sur /login.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  const isApiCall = request.url.startsWith(API_URL);

  const outgoing =
    token && isApiCall
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      const isLoginCall = request.url.endsWith('/auth/login');
      if (error instanceof HttpErrorResponse && error.status === 401 && isApiCall && !isLoginCall) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};
