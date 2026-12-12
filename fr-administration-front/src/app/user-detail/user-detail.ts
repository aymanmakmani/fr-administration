import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { filter, forkJoin, switchMap } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { User } from '../core/models';
import { AssociationsService } from '../data/associations.service';
import { UsersService } from '../data/users.service';
import { ConfirmService } from '../shared/confirm.service';

/** Une ligne de la liste « associations de l'utilisateur ». */
export interface Membership {
  idAssociation: number;
  associationName: string;
  role: string;
}

@Component({
  selector: 'app-user-detail',
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
  ],
  templateUrl: './user-detail.html',
  styleUrl: './user-detail.css',
})
export class UserDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly usersService = inject(UsersService);
  private readonly associationsService = inject(AssociationsService);
  private readonly confirmService = inject(ConfirmService);
  private readonly snackBar = inject(MatSnackBar);

  readonly user = signal<User | null>(null);
  readonly memberships = signal<Membership[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Trois requêtes en parallèle : l'utilisateur, ses rôles, et la liste des associations
    // (pour retrouver le nom de chaque association à partir de son id).
    forkJoin({
      user: this.usersService.getById(id),
      roles: this.usersService.getRoles(id),
      associations: this.associationsService.getAll(),
    }).subscribe({
      next: ({ user, roles, associations }) => {
        this.user.set(user);
        this.memberships.set(
          roles.map((role) => ({
            idAssociation: role.idAssociation,
            role: role.name,
            associationName:
              associations.find((association) => association.id === role.idAssociation)?.name ??
              `Association n°${role.idAssociation}`,
          })),
        );
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(
          error.status === 404 ? 'Utilisateur introuvable.' : "Impossible de charger l'utilisateur.",
        );
        this.loading.set(false);
      },
    });
  }

  remove(): void {
    const user = this.user();
    if (!user) {
      return;
    }
    this.confirmService
      .confirm({
        title: "Supprimer l'utilisateur",
        message: `Supprimer ${user.firstname} ${user.lastname} ? Cette action est définitive.`,
        confirmLabel: 'Supprimer',
      })
      .pipe(
        filter((confirmed) => confirmed),
        switchMap(() => this.usersService.remove(user.id)),
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Utilisateur supprimé', 'OK', { duration: 3000 });
          if (user.id === this.auth.currentUserId()) {
            this.auth.logout();
          } else {
            void this.router.navigateByUrl('/users');
          }
        },
        error: () => this.snackBar.open('Suppression impossible', 'OK', { duration: 4000 }),
      });
  }
}
