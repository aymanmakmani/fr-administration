import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { validJwt } from '../../testing/jwt-helper';
import { API_URL } from './api';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', validJwt(1));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  it('ajoute le token Bearer aux requêtes vers le backend', () => {
    http.get(`${API_URL}/users`).subscribe();
    const request = controller.expectOne(`${API_URL}/users`);
    expect(request.request.headers.get('Authorization')).toBe(`Bearer ${auth.token()}`);
  });

  it('n’ajoute pas le token aux autres sites', () => {
    http.get('https://example.org/data').subscribe();
    const request = controller.expectOne('https://example.org/data');
    expect(request.request.headers.has('Authorization')).toBe(false);
  });

  it('déconnecte l’utilisateur quand le backend répond 401', () => {
    const logout = vi.spyOn(auth, 'logout').mockImplementation(() => undefined);
    http.get(`${API_URL}/users`).subscribe({ error: () => undefined });
    controller.expectOne(`${API_URL}/users`).flush('Unauthorized', {
      status: 401,
      statusText: 'Unauthorized',
    });
    expect(logout).toHaveBeenCalled();
  });

  it('ne déconnecte pas sur une 401 du login (mauvais mot de passe)', () => {
    const logout = vi.spyOn(auth, 'logout').mockImplementation(() => undefined);
    http.post(`${API_URL}/auth/login`, {}).subscribe({ error: () => undefined });
    controller.expectOne(`${API_URL}/auth/login`).flush('Unauthorized', {
      status: 401,
      statusText: 'Unauthorized',
    });
    expect(logout).not.toHaveBeenCalled();
  });
});
