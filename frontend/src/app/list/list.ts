import { Component, Input, OnInit } from '@angular/core';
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
  @Input() dataList: IData[] = [];
  pageTitle = 'Compendium';

  constructor(
    private readonly dataApiService: DataApiService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.url.subscribe((segments) => {
      const currentRoute = segments[0]?.path;

      if (currentRoute === 'monsters') {
        this.getMonsters();
      } else if (currentRoute === 'creatures') {
        this.getCreatures();
      }
    });
  }

  getAll(): void {
    this.dataApiService.getAll().subscribe({
      next: (data) => {
        this.dataList = data;
        this.pageTitle = 'Monstres et créatures';
      },
      error: (error: unknown) => console.error(error),
    });
  }

  getMonsters(): void {
    this.dataApiService.getMonsters().subscribe({
      next: (data) => {
        this.dataList = data;
        this.pageTitle = 'Monsters';
      },
      error: (error: unknown) => console.error(error),
    });
  }

  getCreatures(): void {
    this.dataApiService.getCreatures().subscribe({
      next: (data) => {
        this.dataList = data;
        this.pageTitle = 'Creatures';
      },
      error: (error: unknown) => console.error(error),
    });
  }
}
