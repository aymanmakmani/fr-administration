import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { expiredJwt, validJwt } from '../../testing/jwt-helper';
import { API_URL } from './api';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    return {
      service: TestBed.inject(AuthService),
      http: TestBed.inject(HttpTestingController),
      router: TestBed.inject(Router),
    };
  }

  beforeEach(() => localStorage.clear());

  it('n’est pas connecté sans token', () => {
    const { service } = setup();
    expect(service.isLogged()).toBe(false);
    expect(service.currentUserId()).toBeNull();
  });

  it('envoie l’id comme username et mémorise le token après le login', () => {
    const { service, http } = setup();
    const token = validJwt(7);

    service.login(7, 'secret').subscribe();
    const request = http.expectOne(`${API_URL}/auth/login`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: '7', password: 'secret' });
    request.flush({ access_token: token });

    expect(service.isLogged()).toBe(true);
    expect(service.currentUserId()).toBe(7);
    expect(localStorage.getItem('token')).toBe(token);
  });

  it('reprend le token déjà présent dans le localStorage', () => {
    localStorage.setItem('token', validJwt(2));
    const { service } = setup();
    expect(service.isLogged()).toBe(true);
    expect(service.currentUserId()).toBe(2);
  });

  it('considère un token expiré comme non connecté', () => {
    localStorage.setItem('token', expiredJwt(2));
    const { service } = setup();
    expect(service.isLogged()).toBe(false);
  });

  it('logout efface le token et redirige vers /login', () => {
    localStorage.setItem('token', validJwt(2));
    const { service, router } = setup();
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    service.logout();

    expect(service.isLogged()).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
