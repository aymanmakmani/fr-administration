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
import { Association } from '../core/models';
import { AssociationsService } from '../data/associations.service';
import { ConfirmService } from '../shared/confirm.service';

@Component({
  selector: 'app-associations-list',
  imports: [
    RouterLink,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './associations-list.html',
  styleUrl: './associations-list.css',
})
export class AssociationsList {
  private readonly associationsService = inject(AssociationsService);
  private readonly confirmService = inject(ConfirmService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['id', 'name', 'members', 'actions'];

  readonly associations = signal<Association[]>([]);
  readonly filter = signal('');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly filteredAssociations = computed(() => {
    const term = this.filter().trim().toLowerCase();
    if (!term) {
      return this.associations();
    }
    return this.associations().filter((association) =>
      `${association.id} ${association.name}`.toLowerCase().includes(term),
    );
  });

  constructor() {
    this.associationsService.getAll().subscribe({
      next: (associations) => {
        this.associations.set(associations);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les associations.');
        this.loading.set(false);
      },
    });
  }

  applyFilter(event: Event): void {
    this.filter.set((event.target as HTMLInputElement).value);
  }

  remove(association: Association): void {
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
          this.associations.update((list) => list.filter((a) => a.id !== association.id));
          this.snackBar.open('Association supprimée', 'OK', { duration: 3000 });
        },
        error: () => this.snackBar.open('Suppression impossible', 'OK', { duration: 4000 }),
      });
  }
}
