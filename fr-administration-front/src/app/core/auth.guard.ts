import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Réserve une route aux utilisateurs connectés (sinon : redirection vers /login). */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLogged() ? true : inject(Router).createUrlTree(['/login']);
};

/** Empêche un utilisateur déjà connecté de revoir la page de login. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLogged() ? inject(Router).createUrlTree(['/']) : true;
};
