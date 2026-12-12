import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { Home } from './home/home';
import { Login } from './login/login';
import { UserDetail } from './user-detail/user-detail';
import { UserForm } from './user-form/user-form';
import { UsersList } from './users-list/users-list';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard], title: 'Connexion' },
  { path: '', component: Home, canActivate: [authGuard], title: 'Accueil' },
  { path: 'users', component: UsersList, canActivate: [authGuard], title: 'Utilisateurs' },
  { path: 'users/new', component: UserForm, canActivate: [authGuard], title: 'Nouvel utilisateur' },
  {
    path: 'users/:id/edit',
    component: UserForm,
    canActivate: [authGuard],
    title: "Modifier l'utilisateur",
  },
  { path: 'users/:id', component: UserDetail, canActivate: [authGuard], title: 'Fiche utilisateur' },
  {
    path: 'profile',
    component: UserForm,
    canActivate: [authGuard],
    data: { profile: true },
    title: 'Mon profil',
  },
  { path: '**', redirectTo: '' },
];
