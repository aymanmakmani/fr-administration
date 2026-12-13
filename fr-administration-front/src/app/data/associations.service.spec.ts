import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../core/api';
import { AssociationsService } from './associations.service';

describe('AssociationsService', () => {
  let service: AssociationsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AssociationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET /associations', () => {
    service.getAll().subscribe();
    expect(http.expectOne(`${API_URL}/associations`).request.method).toBe('GET');
  });

  it('GET /associations/:id/members', () => {
    service.getMembers(3).subscribe();
    expect(http.expectOne(`${API_URL}/associations/3/members`).request.method).toBe('GET');
  });

  it('GET /associations/:id/minutes trié par date décroissante par défaut', () => {
    service.getMinutes(3).subscribe();
    const request = http.expectOne((r) => r.url === `${API_URL}/associations/3/minutes`);
    expect(request.request.params.get('sort')).toBe('date');
    expect(request.request.params.get('order')).toBe('DESC');
  });

  it('POST /associations avec le nom et les ids des membres', () => {
    service.create({ name: 'Club', idUsers: [1, 2] }).subscribe();
    const request = http.expectOne(`${API_URL}/associations`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'Club', idUsers: [1, 2] });
  });

  it('PUT /associations/:id', () => {
    service.update(3, { name: 'Nouveau nom' }).subscribe();
    const request = http.expectOne(`${API_URL}/associations/3`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ name: 'Nouveau nom' });
  });

  it('DELETE /associations/:id', () => {
    service.remove(3).subscribe();
    expect(http.expectOne(`${API_URL}/associations/3`).request.method).toBe('DELETE');
  });
});
