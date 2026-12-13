import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../core/api';
import { MinutesService } from './minutes.service';

describe('MinutesService', () => {
  let service: MinutesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MinutesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('POST /minutes', () => {
    const input = { content: 'PV', idVoters: [1, 2], date: '12/12/2026', idAssociation: 3 };
    service.create(input).subscribe();
    const request = http.expectOne(`${API_URL}/minutes`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
  });

  it('DELETE /minutes/:id', () => {
    service.remove(4).subscribe();
    expect(http.expectOne(`${API_URL}/minutes/4`).request.method).toBe('DELETE');
  });
});
