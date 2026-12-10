import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { IData } from '../data/IData';

@Component({
  selector: 'app-item',
  imports: [MatCardModule, RouterLink, RouterLinkActive],
  templateUrl: './item.html',
  styleUrl: './item.css',
})
export class Item {
  @Input({ required: true }) myData!: IData;
}
