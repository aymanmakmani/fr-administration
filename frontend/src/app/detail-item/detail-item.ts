import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataApiService } from '../data/data-api.service';
import { IData } from '../data/IData';

@Component({
  selector: 'app-detail-item',
  templateUrl: './detail-item.html',
  styleUrl: './detail-item.css',
})
export class DetailItem implements OnInit {
  entry: IData | null = null;
  errorMessage = '';
  isLoading = true;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly dataApiService: DataApiService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((parameters) => {
      const id = Number(parameters.get('id'));

      if (Number.isInteger(id) && id > 0) {
        this.isLoading = true;
        this.errorMessage = '';
        this.dataApiService.getItem(id).subscribe({
          next: (entry) => {
            this.entry = entry;
            this.isLoading = false;
          },
          error: () => {
            this.entry = null;
            this.errorMessage = 'Impossible de récupérer cette entrée.';
            this.isLoading = false;
          },
        });
      } else {
        this.entry = null;
        this.errorMessage = 'Identifiant invalide.';
        this.isLoading = false;
      }
    });
  }
}
