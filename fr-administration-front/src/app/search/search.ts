import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AssociationsService } from '../data/associations.service';
import { UsersService } from '../data/users.service';

export type SearchKind = 'user' | 'association';

/** Recherche d'un utilisateur ou d'une association par son id. */
@Component({
  selector: 'app-search',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly associationsService = inject(AssociationsService);

  readonly form = new FormGroup({
    kind: new FormControl<SearchKind>('user', { nonNullable: true }),
    id: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
  });

  readonly searching = signal(false);
  readonly error = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { kind, id } = this.form.getRawValue();
    const targetId = id as number;
    const label = kind === 'user' ? 'Aucun utilisateur' : 'Aucune association';
    this.searching.set(true);
    this.error.set(null);

    // On vérifie que l'élément existe avant de naviguer : sinon on affiche l'erreur ici.
    const request: Observable<unknown> =
      kind === 'user'
        ? this.usersService.getById(targetId)
        : this.associationsService.getById(targetId);

    request.subscribe({
      next: () => {
        this.searching.set(false);
        void this.router.navigateByUrl(`/${kind === 'user' ? 'users' : 'associations'}/${targetId}`);
      },
      error: (error: HttpErrorResponse) => {
        this.searching.set(false);
        this.error.set(
          error.status === 404
            ? `${label} avec l'id ${targetId}.`
            : 'La recherche a échoué. Réessayez.',
        );
      },
    });
  }
}
