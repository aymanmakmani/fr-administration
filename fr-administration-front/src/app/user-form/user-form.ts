import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { UserUpdate } from '../core/models';
import { UsersService } from '../data/users.service';

/**
 * Formulaire partagé : création (/users/new), modification (/users/:id/edit)
 * et « Mon profil » (/profile : l'utilisateur connecté modifie ses propres informations).
 */
@Component({
  selector: 'app-user-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css',
})
export class UserForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly snackBar = inject(MatSnackBar);

  private readonly auth = inject(AuthService);

  /** Route /profile : on édite l'utilisateur connecté. */
  readonly isProfile = this.route.snapshot.data['profile'] === true;

  /** null = création ; sinon id de l'utilisateur modifié. */
  readonly userId: number | null = this.isProfile ? this.auth.currentUserId() : this.readUserId();
  readonly isEdit = this.userId !== null;
  readonly title = computed(() => {
    if (this.isProfile) {
      return 'Mon profil';
    }
    return this.isEdit ? "Modifier l'utilisateur" : 'Nouvel utilisateur';
  });

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    firstname: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastname: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    age: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(18),
      Validators.pattern(/^\d+$/),
    ]),
    // Obligatoire à la création ; en modification, vide = on ne change pas le mot de passe.
    password: new FormControl('', {
      nonNullable: true,
      validators: this.isEdit ? [] : [Validators.required],
    }),
  });

  constructor() {
    if (this.userId !== null) {
      this.usersService.getById(this.userId).subscribe({
        next: (user) =>
          this.form.patchValue({
            firstname: user.firstname,
            lastname: user.lastname,
            age: user.age,
          }),
        error: () => this.error.set("Impossible de charger l'utilisateur."),
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { firstname, lastname, age, password } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);

    const request =
      this.userId === null
        ? this.usersService.create({
            firstname: firstname.trim(),
            lastname: lastname.trim(),
            age: Number(age),
            password,
          })
        : this.usersService.update(this.userId, this.buildUpdate());

    request.subscribe({
      next: (user) => {
        this.snackBar.open(this.isEdit ? 'Utilisateur modifié' : 'Utilisateur créé', 'OK', {
          duration: 3000,
        });
        if (this.isProfile) {
          // On reste sur la page ; on vide juste le champ mot de passe.
          this.saving.set(false);
          this.form.controls.password.reset('');
        } else {
          void this.router.navigateByUrl(`/users/${user.id}`);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(`Enregistrement impossible (${error.status || 'serveur injoignable'}).`);
      },
    });
  }

  /** Corps du PUT : le mot de passe n'est envoyé que s'il a été saisi. */
  private buildUpdate(): UserUpdate {
    const { firstname, lastname, age, password } = this.form.getRawValue();
    const update: UserUpdate = {
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      age: Number(age),
    };
    if (password) {
      update.password = password;
    }
    return update;
  }

  private readUserId(): number | null {
    const id = this.route.snapshot.paramMap.get('id');
    return id === null ? null : Number(id);
  }
}
