import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatCardModule, MatIconModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly auth = inject(AuthService);

  /** Raccourcis vers les grandes fonctionnalités de l'application. */
  protected readonly shortcuts = [
    { label: 'Utilisateurs', description: 'Lister, créer, modifier, supprimer', icon: 'person', link: '/users' },
    { label: 'Associations', description: 'Membres, rôles et procès-verbaux', icon: 'groups', link: '/associations' },
    { label: 'Recherche', description: 'Retrouver un élément par son id', icon: 'search', link: '/search' },
    { label: 'Mon profil', description: 'Modifier mes informations', icon: 'account_circle', link: '/profile' },
  ];
}
