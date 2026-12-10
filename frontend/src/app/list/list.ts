import { Component, Input, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IData } from '../data/IData';
import { DataApiService } from '../data/data-api.service';
import { Item } from '../item/item';

@Component({
  selector: 'app-list',
  imports: [Item],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit {
  readonly dataList = signal<IData[]>([]);
  readonly pageTitle = signal('Compendium');
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  @Input({ alias: 'dataList' })
  set listInput(value: IData[]) {
    this.dataList.set(value ?? []);
    this.isLoading.set(false);
  }

  constructor(
    private readonly dataApiService: DataApiService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const currentRoute = this.route.snapshot.routeConfig?.path;

    if (currentRoute === 'monsters') {
      this.getMonsters();
    } else if (currentRoute === 'creatures') {
      this.getCreatures();
    }
  }

  getAll(): void {
    this.dataApiService.getAll().subscribe({
      next: (data) => {
        this.dataList.set(data);
        this.pageTitle.set('Monstres et créatures');
        this.isLoading.set(false);
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  getMonsters(): void {
    this.dataApiService.getMonsters().subscribe({
      next: (data) => {
        this.dataList.set(data);
        this.pageTitle.set('Monsters');
        this.isLoading.set(false);
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  getCreatures(): void {
    this.dataApiService.getCreatures().subscribe({
      next: (data) => {
        this.dataList.set(data);
        this.pageTitle.set('Creatures');
        this.isLoading.set(false);
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  private handleError(error: unknown): void {
    this.errorMessage.set('Impossible de récupérer les données. Réessayez plus tard.');
    this.isLoading.set(false);
    console.error(error);
  }
}
