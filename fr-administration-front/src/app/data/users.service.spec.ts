import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../core/api';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(UsersService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET /users', () => {
    service.getAll().subscribe();
    expect(http.expectOne(`${API_URL}/users`).request.method).toBe('GET');
  });

  it('GET /users/:id/roles', () => {
    service.getRoles(4).subscribe();
    expect(http.expectOne(`${API_URL}/users/4/roles`).request.method).toBe('GET');
  });

  it('POST /users avec le corps du formulaire', () => {
    const input = { firstname: 'Jane', lastname: 'Doe', age: 30, password: 'pw' };
    service.create(input).subscribe();
    const request = http.expectOne(`${API_URL}/users`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
  });

  it('PUT /users/:id', () => {
    service.update(2, { firstname: 'Jo' }).subscribe();
    const request = http.expectOne(`${API_URL}/users/2`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ firstname: 'Jo' });
  });

  it('DELETE /users/:id', () => {
    service.remove(2).subscribe();
    expect(http.expectOne(`${API_URL}/users/2`).request.method).toBe('DELETE');
  });
});
