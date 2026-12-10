import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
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
  imports: [ReactiveFormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule],
  templateUrl: './search-name.html',
  styleUrl: './search-name.css',
})
export class SearchName implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataApiService = inject(DataApiService);
  private readonly router = inject(Router);

  readonly controlName = new FormControl<string | IData>('', { nonNullable: true });
  listData: IData[] = [];
  filteredList: IData[] = [];
  selectedData: IData | null = null;

  ngOnInit(): void {
    this.dataApiService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.listData = data;
          this.filteredList = data;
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

          return value ? [value] : this.listData;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => (this.filteredList = data));
  }

  displayName(value: IData | string | null): string {
    return typeof value === 'string' ? value : (value?.name ?? '');
  }

  onFormSubmit(): void {
    console.log('submit form');
    const value = this.controlName.value;
    this.selectedData =
      typeof value === 'string'
        ? (this.listData.find((item) => item.name.toLowerCase() === value.trim().toLowerCase()) ?? null)
        : value;

    if (this.selectedData) {
      void this.router.navigate(['/creature', this.selectedData.id]);
    }
  }

  private _filterName(value: string): IData[] {
    const query = value.trim().toLowerCase();
    return this.listData.filter((item) => item.name.toLowerCase().includes(query));
  }
}
