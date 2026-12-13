import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { toBackendDate } from '../core/date';
import { User } from '../core/models';
import { AssociationsService } from '../data/associations.service';
import { MinutesService } from '../data/minutes.service';

/** Ajout d'un procès-verbal : /associations/:id/minutes/new */
@Component({
  selector: 'app-minute-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './minute-form.html',
  styleUrl: './minute-form.css',
})
export class MinuteForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly associationsService = inject(AssociationsService);
  private readonly minutesService = inject(MinutesService);
  private readonly snackBar = inject(MatSnackBar);

  readonly associationId = Number(this.route.snapshot.paramMap.get('id'));

  readonly associationName = signal('');
  /** Seuls les membres de l'association peuvent voter (règle du backend). */
  readonly members = signal<User[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    date: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    content: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    idVoters: new FormControl<number[]>([], { nonNullable: true }),
  });

  constructor() {
    forkJoin({
      association: this.associationsService.getById(this.associationId),
      members: this.associationsService.getMembers(this.associationId),
    }).subscribe({
      next: ({ association, members }) => {
        this.associationName.set(association.name);
        this.members.set(members);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(
          error.status === 404 ? 'Association introuvable.' : "Impossible de charger l'association.",
        );
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { date, content, idVoters } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);

    this.minutesService
      .create({
        content: content.trim(),
        idVoters,
        date: toBackendDate(date),
        idAssociation: this.associationId,
      })
      .subscribe({
        next: () => {
          this.snackBar.open('Procès-verbal ajouté', 'OK', { duration: 3000 });
          void this.router.navigateByUrl(`/associations/${this.associationId}`);
        },
        error: (error: HttpErrorResponse) => {
          this.saving.set(false);
          this.error.set(`Enregistrement impossible (${error.status || 'serveur injoignable'}).`);
        },
      });
  }
}
