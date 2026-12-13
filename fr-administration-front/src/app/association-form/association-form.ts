import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { User } from '../core/models';
import { AssociationsService } from '../data/associations.service';
import { RolesService } from '../data/roles.service';
import { UsersService } from '../data/users.service';
import { MemberDraft, diffRoles } from './role-sync';

type MemberGroup = FormGroup<{
  idUser: FormControl<number | null>;
  role: FormControl<string>;
}>;

/** Refuse qu'un même utilisateur soit choisi deux fois. */
function uniqueUsers(control: AbstractControl): ValidationErrors | null {
  const ids = (control as FormArray<MemberGroup>).controls
    .map((group) => group.controls.idUser.value)
    .filter((id): id is number => id !== null);
  return new Set(ids).size === ids.length ? null : { duplicateUser: true };
}

/** Formulaire partagé : création (/associations/new) et modification (/associations/:id/edit). */
@Component({
  selector: 'app-association-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './association-form.html',
  styleUrl: './association-form.css',
})
export class AssociationForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly associationsService = inject(AssociationsService);
  private readonly rolesService = inject(RolesService);
  private readonly usersService = inject(UsersService);
  private readonly snackBar = inject(MatSnackBar);

  /** null = création ; sinon id de l'association modifiée. */
  readonly associationId: number | null = this.readId();
  readonly isEdit = this.associationId !== null;

  readonly roleSuggestions = ['Président', 'Trésorier', 'Secrétaire', 'Membre'];

  readonly users = signal<User[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    members: new FormArray<MemberGroup>([], [uniqueUsers]),
  });

  /** Rôles existants avant l'édition : sert à calculer ce qu'il faut créer/modifier/supprimer. */
  private initialRoles = new Map<number, string | null>();

  constructor() {
    if (this.associationId === null) {
      this.usersService.getAll().subscribe({
        next: (users) => {
          this.users.set(users);
          this.loading.set(false);
        },
        error: () => this.fail('Impossible de charger les utilisateurs.'),
      });
    } else {
      this.loadForEdit(this.associationId);
    }
  }

  get members(): FormArray<MemberGroup> {
    return this.form.controls.members;
  }

  addMember(): void {
    this.members.push(
      new FormGroup({
        idUser: new FormControl<number | null>(null, [Validators.required]),
        role: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      }),
    );
  }

  removeMember(index: number): void {
    this.members.removeAt(index);
  }

  /** Vrai si cet utilisateur est déjà choisi dans une AUTRE ligne (option désactivée). */
  isTaken(userId: number, rowIndex: number): boolean {
    return this.members.controls.some(
      (group, index) => index !== rowIndex && group.controls.idUser.value === userId,
    );
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);

    const request$ =
      this.associationId === null ? this.create(this.drafts()) : this.update(this.associationId);

    request$.subscribe({
      next: ({ id }) => {
        this.snackBar.open(this.isEdit ? 'Association modifiée' : 'Association créée', 'OK', {
          duration: 3000,
        });
        void this.router.navigateByUrl(`/associations/${id}`);
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(`Enregistrement impossible (${error.status || 'serveur injoignable'}).`);
      },
    });
  }

  /**
   * Création en deux étapes côté API :
   *   1. POST /associations  (nom + ids des membres) -> on récupère l'id de l'association ;
   *   2. un POST /roles par membre, maintenant que l'id existe.
   */
  private create(drafts: MemberDraft[]): Observable<{ id: number }> {
    const { name } = this.form.getRawValue();
    return this.associationsService
      .create({ name: name.trim(), idUsers: drafts.map((draft) => draft.idUser) })
      .pipe(
        switchMap((association) =>
          this.runAll(
            drafts.map((draft) =>
              this.rolesService.create({
                name: draft.role,
                idUser: draft.idUser,
                idAssociation: association.id,
              }),
            ),
          ).pipe(map(() => association)),
        ),
      );
  }

  /** Modification : PUT de l'association, puis seulement les requêtes /roles nécessaires. */
  private update(id: number): Observable<{ id: number }> {
    const { name } = this.form.getRawValue();
    const drafts = this.drafts();
    const changes = diffRoles(this.initialRoles, drafts);

    return this.associationsService
      .update(id, { name: name.trim(), idUsers: drafts.map((draft) => draft.idUser) })
      .pipe(
        switchMap(() =>
          this.runAll([
            ...changes.toRemove.map((idUser) => this.rolesService.remove(idUser, id)),
            ...changes.toCreate.map((draft) =>
              this.rolesService.create({ name: draft.role, idUser: draft.idUser, idAssociation: id }),
            ),
            ...changes.toUpdate.map((draft) =>
              this.rolesService.update(draft.idUser, id, draft.role),
            ),
          ]),
        ),
        map(() => ({ id })),
      );
  }

  private loadForEdit(id: number): void {
    forkJoin({
      association: this.associationsService.getById(id),
      members: this.associationsService.getMembers(id),
      roles: this.rolesService.getAll(),
      users: this.usersService.getAll(),
    }).subscribe({
      next: ({ association, members, roles, users }) => {
        this.users.set(users);
        this.form.controls.name.setValue(association.name);
        for (const member of members) {
          const role = roles.find((r) => r.idUser === member.id && r.idAssociation === id)?.name;
          this.initialRoles.set(member.id, role ?? null);
          this.addMember();
          this.members.at(-1).setValue({ idUser: member.id, role: role ?? '' });
        }
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) =>
        this.fail(error.status === 404 ? 'Association introuvable.' : "Impossible de charger l'association."),
    });
  }

  private drafts(): MemberDraft[] {
    return this.members.controls.map((group) => ({
      idUser: group.controls.idUser.value as number,
      role: group.controls.role.value.trim(),
    }));
  }

  /** forkJoin([]) ne produit rien : on le remplace par une valeur vide pour continuer la chaîne. */
  private runAll(requests: Observable<unknown>[]): Observable<unknown> {
    return requests.length ? forkJoin(requests) : of([]);
  }

  private fail(message: string): void {
    this.error.set(message);
    this.loading.set(false);
  }

  private readId(): number | null {
    const id = this.route.snapshot.paramMap.get('id');
    return id === null ? null : Number(id);
  }
}
