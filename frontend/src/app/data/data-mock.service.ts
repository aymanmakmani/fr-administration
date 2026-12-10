import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { IData } from './IData';
import { DATA } from './mock-data';

@Injectable({
  providedIn: 'root',
})
export class DataMockService {
  getAll(): Observable<IData[]> {
    return of(DATA);
  }

  getMonsters(): Observable<IData[]> {
    return of(DATA.filter((item) => item.category === 'monsters'));
  }

  getCreatures(): Observable<IData[]> {
    return of(DATA.filter((item) => item.category === 'creatures'));
  }

  getById(id: number): Observable<IData | undefined> {
    return of(DATA.find((item) => item.id === id));
  }
}
