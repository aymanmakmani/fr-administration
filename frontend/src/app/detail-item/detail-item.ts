import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataApiService } from '../data/data-api.service';
import { IData } from '../data/IData';

@Component({
  selector: 'app-detail-item',
  templateUrl: './detail-item.html',
  styleUrl: './detail-item.css',
})
export class DetailItem implements OnInit {
  readonly entry = signal<IData | null>(null);
  readonly errorMessage = signal('');
  readonly isLoading = signal(true);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly dataApiService: DataApiService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((parameters) => {
      const id = Number(parameters.get('id'));

      if (Number.isInteger(id) && id > 0) {
        this.isLoading.set(true);
        this.errorMessage.set('');
        this.dataApiService.getItem(id).subscribe({
          next: (entry) => {
            this.entry.set(entry);
            this.isLoading.set(false);
          },
          error: () => {
            this.entry.set(null);
            this.errorMessage.set('Impossible de récupérer cette entrée.');
            this.isLoading.set(false);
          },
        });
      } else {
        this.entry.set(null);
        this.errorMessage.set('Identifiant invalide.');
        this.isLoading.set(false);
      }
    });
  }
}
