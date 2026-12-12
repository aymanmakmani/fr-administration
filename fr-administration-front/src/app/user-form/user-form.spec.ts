import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { UsersService } from '../data/users.service';
import { UserForm } from './user-form';

describe('UserForm', () => {
  const service = { getById: vi.fn(), create: vi.fn(), update: vi.fn() };
  const snackBar = { open: vi.fn() };

  async function setup(id: string | null, data: Record<string, unknown> = {}) {
    await TestBed.configureTestingModule({
      imports: [UserForm],
      providers: [
        provideRouter([]),
        { provide: UsersService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
        { provide: AuthService, useValue: { currentUserId: () => 4 } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}), data } },
        },
      ],
    }).compileComponents();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(UserForm);
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, navigate };
  }

  beforeEach(() => {
    for (const mock of [service.getById, service.create, service.update, snackBar.open]) {
      mock.mockReset();
    }
  });

  describe('création', () => {
    it('refuse un utilisateur mineur', async () => {
      const { component } = await setup(null);
      component.form.setValue({ firstname: 'A', lastname: 'B', age: 17, password: 'pw' });
      expect(component.form.controls.age.hasError('min')).toBe(true);
      expect(component.form.invalid).toBe(true);
    });

    it('exige un mot de passe', async () => {
      const { component } = await setup(null);
      component.form.setValue({ firstname: 'A', lastname: 'B', age: 20, password: '' });
      expect(component.form.controls.password.hasError('required')).toBe(true);
    });

    it('envoie les données au backend puis retourne à la liste', async () => {
      service.create.mockReturnValue(of({ id: 5 }));
      const { component, navigate } = await setup(null);

      component.form.setValue({ firstname: ' Jane ', lastname: 'Doe', age: 30, password: 'pw' });
      component.submit();

      expect(service.create).toHaveBeenCalledWith({
        firstname: 'Jane',
        lastname: 'Doe',
        age: 30,
        password: 'pw',
      });
      expect(navigate).toHaveBeenCalledWith('/users/5');
    });

    it('affiche une erreur si le backend refuse', async () => {
      service.create.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
      const { component } = await setup(null);

      component.form.setValue({ firstname: 'A', lastname: 'B', age: 30, password: 'pw' });
      component.submit();

      expect(component.error()).toContain('500');
      expect(component.saving()).toBe(false);
    });
  });

  describe('modification', () => {
    const user = { id: 3, firstname: 'Bob', lastname: 'Martin', age: 45 };

    it('pré-remplit le formulaire avec l’utilisateur existant', async () => {
      service.getById.mockReturnValue(of(user));
      const { component } = await setup('3');
      expect(service.getById).toHaveBeenCalledWith(3);
      expect(component.form.getRawValue()).toEqual({
        firstname: 'Bob',
        lastname: 'Martin',
        age: 45,
        password: '',
      });
    });

    it('n’envoie pas le mot de passe quand il est vide', async () => {
      service.getById.mockReturnValue(of(user));
      service.update.mockReturnValue(of(user));
      const { component } = await setup('3');

      component.form.patchValue({ firstname: 'Robert' });
      component.submit();

      expect(service.update).toHaveBeenCalledWith(3, {
        firstname: 'Robert',
        lastname: 'Martin',
        age: 45,
      });
    });

    it('envoie le nouveau mot de passe quand il est saisi', async () => {
      service.getById.mockReturnValue(of(user));
      service.update.mockReturnValue(of(user));
      const { component } = await setup('3');

      component.form.patchValue({ password: 'nouveau' });
      component.submit();

      expect(service.update).toHaveBeenCalledWith(3, expect.objectContaining({ password: 'nouveau' }));
    });
  });

  describe('mon profil', () => {
    const me = { id: 4, firstname: 'Moi', lastname: 'Même', age: 28 };

    it('charge l’utilisateur connecté (id lu dans le token)', async () => {
      service.getById.mockReturnValue(of(me));
      const { component } = await setup(null, { profile: true });
      expect(service.getById).toHaveBeenCalledWith(4);
      expect(component.title()).toBe('Mon profil');
      expect(component.form.getRawValue().firstname).toBe('Moi');
    });

    it('enregistre les changements sans quitter la page', async () => {
      service.getById.mockReturnValue(of(me));
      service.update.mockReturnValue(of(me));
      const { component, navigate } = await setup(null, { profile: true });

      component.form.patchValue({ lastname: 'Nouveau', password: 'abc' });
      component.submit();

      expect(service.update).toHaveBeenCalledWith(4, {
        firstname: 'Moi',
        lastname: 'Nouveau',
        age: 28,
        password: 'abc',
      });
      expect(navigate).not.toHaveBeenCalled();
      expect(component.form.controls.password.value).toBe('');
    });
  });
});
