import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { map, startWith } from 'rxjs';
import { IData } from '../data/IData';
import { DataApiService } from '../data/data-api.service';

@Component({
  selector: 'app-search-name',
  imports: [FormsModule, ReactiveFormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule],
  templateUrl: './search-name.html',
  styleUrl: './search-name.css',
})
export class SearchName implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataApiService = inject(DataApiService);
  private readonly router = inject(Router);

  readonly controlName = new FormControl<string | IData>('', { nonNullable: true });
  readonly listData = signal<IData[]>([]);
  readonly filteredList = signal<IData[]>([]);
  readonly selectedData = signal<IData | null>(null);

  ngOnInit(): void {
    this.dataApiService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.listData.set(data);
          const value = this.controlName.value;
          this.filteredList.set(
            typeof value === 'string'
              ? this._filterName(value)
              : value
                ? [value]
                : data,
          );
        },
        error: (error: unknown) => console.error(error),
      });

    this.controlName.valueChanges
      .pipe(
        startWith(this.controlName.value),
        map((value) => {
          if (typeof value === 'string') {
            return this._filterName(value);
          }

          return value ? [value] : this.listData();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => this.filteredList.set(data));
  }

  displayName(value: IData | string | null): string {
    return typeof value === 'string' ? value : (value?.name ?? '');
  }

  onFormSubmit(): void {
    const value = this.controlName.value;
    const selectedData =
      typeof value === 'string'
        ? (this.listData().find((item) => item.name.toLowerCase() === value.trim().toLowerCase()) ?? null)
        : value;

    this.selectedData.set(selectedData);

    if (selectedData) {
      void this.router.navigate(['/creature', selectedData.id]);
    }
  }

  private _filterName(value: string): IData[] {
    const query = value.trim().toLowerCase();
    return this.listData().filter((item) => item.name.toLowerCase().includes(query));
  }
}
