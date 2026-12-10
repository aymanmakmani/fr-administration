import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SearchName } from '../search-name/search-name';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive, SearchName],
  templateUrl: './nav.html',
  styleUrl: './nav.css',
})
export class Nav {}
