import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { AssociationDetail } from './association-detail/association-detail';
import { AssociationForm } from './association-form/association-form';
import { AssociationsList } from './associations-list/associations-list';
import { Home } from './home/home';
import { MinuteForm } from './minute-form/minute-form';
import { Login } from './login/login';
import { Search } from './search/search';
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
  {
    path: 'associations',
    component: AssociationsList,
    canActivate: [authGuard],
    title: 'Associations',
  },
  {
    path: 'associations/new',
    component: AssociationForm,
    canActivate: [authGuard],
    title: 'Nouvelle association',
  },
  {
    path: 'associations/:id/edit',
    component: AssociationForm,
    canActivate: [authGuard],
    title: "Modifier l'association",
  },
  {
    path: 'associations/:id/minutes/new',
    component: MinuteForm,
    canActivate: [authGuard],
    title: 'Nouveau procès-verbal',
  },
  {
    path: 'associations/:id',
    component: AssociationDetail,
    canActivate: [authGuard],
    title: 'Fiche association',
  },
  { path: 'search', component: Search, canActivate: [authGuard], title: 'Recherche' },
  { path: '**', redirectTo: '' },
];
