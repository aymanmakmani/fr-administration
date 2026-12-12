import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { User } from '../core/models';
import { UsersService } from '../data/users.service';
import { ConfirmService } from '../shared/confirm.service';

@Component({
  selector: 'app-users-list',
  imports: [
    RouterLink,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css',
})
export class UsersList {
  private readonly usersService = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly confirmService = inject(ConfirmService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['id', 'lastname', 'firstname', 'age', 'actions'];

  readonly users = signal<User[]>([]);
  readonly filter = signal('');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  /** Liste affichée = liste complète filtrée par ce que l'utilisateur tape. */
  readonly filteredUsers = computed(() => {
    const term = this.filter().trim().toLowerCase();
    if (!term) {
      return this.users();
    }
    return this.users().filter((user) =>
      `${user.id} ${user.firstname} ${user.lastname} ${user.age}`.toLowerCase().includes(term),
    );
  });

  constructor() {
    this.load();
  }

  applyFilter(event: Event): void {
    this.filter.set((event.target as HTMLInputElement).value);
  }

  /** Demande confirmation, supprime côté backend, puis retire la ligne de la liste. */
  remove(user: User): void {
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
          this.users.update((users) => users.filter((u) => u.id !== user.id));
          this.snackBar.open('Utilisateur supprimé', 'OK', { duration: 3000 });
          // Si on a supprimé son propre compte, le token n'a plus de sens.
          if (user.id === this.auth.currentUserId()) {
            this.auth.logout();
          }
        },
        error: () =>
          this.snackBar.open('Suppression impossible', 'OK', { duration: 4000 }),
      });
  }

  private load(): void {
    this.usersService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les utilisateurs.');
        this.loading.set(false);
      },
    });
  }
}
