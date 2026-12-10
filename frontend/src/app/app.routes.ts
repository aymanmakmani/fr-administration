import { Routes } from '@angular/router';
import { Home } from './home/home';
import { List } from './list/list';
import { DetailItem } from './detail-item/detail-item';

export const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'monsters', component: List },
  { path: 'creatures', component: List },
  { path: 'entry/:id', component: DetailItem },
  { path: 'creature/:id', component: DetailItem },
  {
    path: 'search',
    loadComponent: () => import('./search/search').then((module) => module.Search),
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', component: Home },
];
