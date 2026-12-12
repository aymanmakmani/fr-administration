import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  const auth = { login: vi.fn() };

  const element = () => fixture.nativeElement as HTMLElement;
  const button = () => element().querySelector('button[type="submit"]') as HTMLButtonElement;

  beforeEach(async () => {
    auth.login.mockReset();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('désactive le bouton tant que le formulaire est incomplet', async () => {
    expect(button().disabled).toBe(true);

    component.form.setValue({ userId: 1, password: 'secret' });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(button().disabled).toBe(false);
  });

  it('appelle login puis redirige vers l’accueil', () => {
    auth.login.mockReturnValue(of(undefined));
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    component.form.setValue({ userId: 3, password: 'secret' });
    component.submit();

    expect(auth.login).toHaveBeenCalledWith(3, 'secret');
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('affiche "incorrect" quand le backend répond 401', async () => {
    auth.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 401 })));

    component.form.setValue({ userId: 3, password: 'mauvais' });
    component.submit();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(element().textContent).toContain('Identifiant ou mot de passe incorrect');
    expect(component.loading()).toBe(false);
  });

  it('affiche un message différent quand le serveur est injoignable', () => {
    auth.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));

    component.form.setValue({ userId: 3, password: 'x' });
    component.submit();

    expect(component.error()).toContain('injoignable');
  });

  it('n’appelle pas le backend si le formulaire est invalide', () => {
    component.submit();
    expect(auth.login).not.toHaveBeenCalled();
  });
});
