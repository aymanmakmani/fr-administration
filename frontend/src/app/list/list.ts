import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IData } from '../data/IData';
import { DataMockService } from '../data/data-mock.service';
import { Item } from '../item/item';

@Component({
  selector: 'app-list',
  imports: [Item],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit {
  dataList: IData[] = [];
  pageTitle = 'Compendium';

  constructor(
    private readonly dataMockService: DataMockService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.url.subscribe((segments) => {
      const currentRoute = segments[0]?.path;

      if (currentRoute === 'monsters') {
        this.getMonsters();
      } else if (currentRoute === 'creatures') {
        this.getCreatures();
      } else {
        this.getAll();
      }
    });
  }

  getAll(): void {
    this.dataMockService.getAll().subscribe({
      next: (data) => {
        this.dataList = data;
        this.pageTitle = 'Monstres et créatures';
      },
      error: (error: unknown) => console.error(error),
    });
  }

  getMonsters(): void {
    this.dataMockService.getMonsters().subscribe({
      next: (data) => {
        this.dataList = data;
        this.pageTitle = 'Monsters';
      },
      error: (error: unknown) => console.error(error),
    });
  }

  getCreatures(): void {
    this.dataMockService.getCreatures().subscribe({
      next: (data) => {
        this.dataList = data;
        this.pageTitle = 'Creatures';
      },
      error: (error: unknown) => console.error(error),
    });
  }
}
