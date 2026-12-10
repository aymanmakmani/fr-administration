import { DestroyRef, Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-search',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  readonly listEffects = ['defense up', 'speed up', 'attack up'];
  filteredEffects: string[] = [];
  checkedMonsters = true;
  checkedCreaturesFood = false;
  checkedCreaturesNoFood = true;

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
      .subscribe((value) => (this.checkedMonsters = value));

    categoryControls.controlCreaturesFood.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => (this.checkedCreaturesFood = value));

    categoryControls.controlCreaturesNoFood.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => (this.checkedCreaturesNoFood = value));

    this.searchGroup.controls.controlEffect.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((effects) => (this.filteredEffects = effects));
  }

  displayEffect(): string {
    const [firstEffect] = this.filteredEffects;

    if (!firstEffect) {
      return '';
    }

    const remainingCount = this.filteredEffects.length - 1;
    return remainingCount === 0
      ? firstEffect
      : `${firstEffect} (+${remainingCount} others)`;
  }
}
