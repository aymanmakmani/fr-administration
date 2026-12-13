import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../core/api';
import { RolesService } from './roles.service';

describe('RolesService', () => {
  let service: RolesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RolesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('POST /roles', () => {
    const input = { name: 'Président', idUser: 1, idAssociation: 2 };
    service.create(input).subscribe();
    const request = http.expectOne(`${API_URL}/roles`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
  });

  it('PUT /roles/:idUser/:idAssociation (l’utilisateur d’abord, puis l’association)', () => {
    service.update(1, 2, 'Trésorier').subscribe();
    const request = http.expectOne(`${API_URL}/roles/1/2`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ name: 'Trésorier' });
  });

  it('DELETE /roles/:idUser/:idAssociation', () => {
    service.remove(1, 2).subscribe();
    expect(http.expectOne(`${API_URL}/roles/1/2`).request.method).toBe('DELETE');
  });
});
