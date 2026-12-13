import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { filter, forkJoin, switchMap } from 'rxjs';
import { Association, Minute, User } from '../core/models';
import { AssociationsService } from '../data/associations.service';
import { MinutesService } from '../data/minutes.service';
import { RolesService } from '../data/roles.service';
import { ConfirmService } from '../shared/confirm.service';

/** Un membre avec son rôle dans CETTE association. */
export interface MemberRow extends User {
  role: string;
}

@Component({
  selector: 'app-association-detail',
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatExpansionModule,
    MatProgressBarModule,
  ],
  templateUrl: './association-detail.html',
  styleUrl: './association-detail.css',
})
export class AssociationDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly associationsService = inject(AssociationsService);
  private readonly rolesService = inject(RolesService);
  private readonly minutesService = inject(MinutesService);
  private readonly confirmService = inject(ConfirmService);
  private readonly snackBar = inject(MatSnackBar);

  readonly memberColumns = ['name', 'age', 'role'];

  readonly association = signal<Association | null>(null);
  readonly members = signal<MemberRow[]>([]);
  readonly minutes = signal<Minute[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Le DTO d'association ne donne pas l'id des membres : on le complète avec
    // /members (utilisateurs avec id) et /roles (rôle de chacun dans cette association).
    forkJoin({
      association: this.associationsService.getById(id),
      members: this.associationsService.getMembers(id),
      roles: this.rolesService.getAll(),
      minutes: this.associationsService.getMinutes(id),
    }).subscribe({
      next: ({ association, members, roles, minutes }) => {
        this.association.set(association);
        this.members.set(
          members.map((member) => ({
            ...member,
            role:
              roles.find((role) => role.idUser === member.id && role.idAssociation === id)?.name ??
              '—',
          })),
        );
        this.minutes.set(minutes);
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

  removeMinute(minute: Minute): void {
    this.confirmService
      .confirm({
        title: 'Supprimer le procès-verbal',
        message: `Supprimer le procès-verbal du ${minute.date} ?`,
        confirmLabel: 'Supprimer',
      })
      .pipe(
        filter((confirmed) => confirmed),
        switchMap(() => this.minutesService.remove(minute.id)),
      )
      .subscribe({
        next: () => {
          this.minutes.update((list) => list.filter((m) => m.id !== minute.id));
          this.snackBar.open('Procès-verbal supprimé', 'OK', { duration: 3000 });
        },
        error: () => this.snackBar.open('Suppression impossible', 'OK', { duration: 4000 }),
      });
  }

  remove(): void {
    const association = this.association();
    if (!association) {
      return;
    }
    this.confirmService
      .confirm({
        title: "Supprimer l'association",
        message: `Supprimer « ${association.name} » ? Ses rôles et ses procès-verbaux seront aussi supprimés.`,
        confirmLabel: 'Supprimer',
      })
      .pipe(
        filter((confirmed) => confirmed),
        switchMap(() => this.associationsService.remove(association.id)),
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Association supprimée', 'OK', { duration: 3000 });
          void this.router.navigateByUrl('/associations');
        },
        error: () => this.snackBar.open('Suppression impossible', 'OK', { duration: 4000 }),
      });
  }
}
