import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataMockService } from '../data/data-mock.service';
import { IData } from '../data/IData';

@Component({
  selector: 'app-detail-item',
  templateUrl: './detail-item.html',
  styleUrl: './detail-item.css',
})
export class DetailItem implements OnInit {
  entry: IData | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly dataMockService: DataMockService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((parameters) => {
      const id = Number(parameters.get('id'));

      if (Number.isInteger(id) && id > 0) {
        this.dataMockService.getById(id).subscribe((entry) => {
          this.entry = entry ?? null;
        });
      }
    });
  }
}
