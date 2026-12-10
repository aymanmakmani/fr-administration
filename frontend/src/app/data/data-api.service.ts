import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { IData, IDataEntryResponse, IDataListResponse } from './IData';

@Injectable({
  providedIn: 'root',
})
export class DataApiService {
  private readonly apiUrl = 'https://api.hyrule-compendium.com/v3';

  constructor(private readonly http: HttpClient) {}

  getItem(entry: number | string): Observable<IData> {
    const encodedEntry = encodeURIComponent(String(entry));

    return this.http
      .get<IDataEntryResponse>(`${this.apiUrl}/compendium/entry/${encodedEntry}`)
      .pipe(map((response) => response.data));
  }

  getAll(): Observable<IData[]> {
    return this.http
      .get<IDataListResponse>(`${this.apiUrl}/compendium`)
      .pipe(map((response) => response.data));
  }

  getMonsters(): Observable<IData[]> {
    return this.http
      .get<IDataListResponse>(`${this.apiUrl}/compendium/category/monsters`)
      .pipe(map((response) => response.data));
  }

  getCreatures(): Observable<IData[]> {
    return this.http
      .get<IDataListResponse>(`${this.apiUrl}/compendium/category/creatures`)
      .pipe(map((response) => response.data));
  }
}
