import { DestroyRef, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { IData } from '../data/IData';
import { DataApiService } from '../data/data-api.service';
import { List } from '../list/list';

@Component({
  selector: 'app-search',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSlideToggleModule,
    List,
  ],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataApiService = inject(DataApiService);

  readonly listEffects = ['defense up', 'speed up', 'attack up'];
  readonly listData = signal<IData[]>([]);
  readonly filteredData = signal<IData[]>([]);
  readonly filteredEffects = signal<string[]>([]);
  readonly checkedMonsters = signal(true);
  readonly checkedCreaturesFood = signal(false);
  readonly checkedCreaturesNoFood = signal(true);

  readonly searchGroup = new FormGroup({
    controlEffect: new FormControl<string[]>([], { nonNullable: true }),
    monstersGroup: new FormGroup({
      controlMonsters: new FormControl(true, { nonNullable: true }),
      controlCreaturesFood: new FormControl(false, { nonNullable: true }),
      controlCreaturesNoFood: new FormControl(true, { nonNullable: true }),
    }),
  });

  ngOnInit(): void {
    const categoryControls = this.searchGroup.controls.monstersGroup.controls;

    categoryControls.controlMonsters.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.checkedMonsters.set(value);
        this._updateList();
      });

    categoryControls.controlCreaturesFood.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.checkedCreaturesFood.set(value);
        this._updateList();
      });

    categoryControls.controlCreaturesNoFood.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.checkedCreaturesNoFood.set(value);
        this._updateList();
      });

    this.searchGroup.controls.controlEffect.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((effects) => {
        this.filteredEffects.set(effects);
        this._updateList();
      });

    this.dataApiService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.listData.set(data);
          this._updateList();
        },
        error: (error: unknown) => console.error(error),
      });
  }

  displayEffect(): string {
    const [firstEffect] = this.filteredEffects();

    if (!firstEffect) {
      return '';
    }

    const remainingCount = this.filteredEffects().length - 1;
    return remainingCount === 0
      ? firstEffect
      : `${firstEffect} (+${remainingCount} others)`;
  }

  private _updateList(): void {
    const categoryFilteredData = this._filterListSlide();
    this.filteredData.set(this._filterListEffect(categoryFilteredData));
  }

  private _filterListSlide(): IData[] {
    return this.listData().filter((item) => {
      if (item.category === 'monsters') {
        return this.checkedMonsters();
      }

      if (item.category === 'creatures' && item.edible === true) {
        return this.checkedCreaturesFood();
      }

      if (item.category === 'creatures' && item.edible === false) {
        return this.checkedCreaturesNoFood();
      }

      return false;
    });
  }

  private _filterListEffect(data: IData[]): IData[] {
    if (this.filteredEffects().length === 0) {
      return data;
    }

    return data.filter(
      (item) =>
        item.category !== 'creatures' ||
        item.edible !== true ||
        this.filteredEffects().includes(item.cooking_effect ?? ''),
    );
  }
}
