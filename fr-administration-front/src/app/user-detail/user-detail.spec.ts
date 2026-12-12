import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { AssociationsService } from '../data/associations.service';
import { UsersService } from '../data/users.service';
import { ConfirmService } from '../shared/confirm.service';
import { UserDetail } from './user-detail';

describe('UserDetail', () => {
  const user = { id: 2, firstname: 'Jane', lastname: 'Doe', age: 30 };
  const users = { getById: vi.fn(), getRoles: vi.fn(), remove: vi.fn() };
  const associations = { getAll: vi.fn() };
  const confirm = { confirm: vi.fn() };
  const auth = { currentUserId: () => 99, logout: vi.fn() };
  const snackBar = { open: vi.fn() };

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [UserDetail],
      providers: [
        provideRouter([]),
        { provide: UsersService, useValue: users },
        { provide: AssociationsService, useValue: associations },
        { provide: ConfirmService, useValue: confirm },
        { provide: AuthService, useValue: auth },
        { provide: MatSnackBar, useValue: snackBar },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '2' }) } },
        },
      ],
    }).compileComponents();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(UserDetail);
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, navigate };
  }

  beforeEach(() => {
    for (const mock of [users.getById, users.getRoles, users.remove, associations.getAll, confirm.confirm, auth.logout, snackBar.open]) {
      mock.mockReset();
    }
  });

  it('affiche l’utilisateur et le nom de ses associations avec son rôle', async () => {
    users.getById.mockReturnValue(of(user));
    users.getRoles.mockReturnValue(of([{ idUser: 2, idAssociation: 7, name: 'Trésorière' }]));
    associations.getAll.mockReturnValue(
      of([
        { id: 6, name: 'Autre', members: [] },
        { id: 7, name: 'Club Info', members: [] },
      ]),
    );

    const { fixture, component } = await setup();

    expect(component.memberships()).toEqual([
      { idAssociation: 7, associationName: 'Club Info', role: 'Trésorière' },
    ]);
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Jane Doe');
    expect(text).toContain('Club Info');
    expect(text).toContain('Trésorière');
  });

  it('indique quand l’utilisateur n’a aucune association', async () => {
    users.getById.mockReturnValue(of(user));
    users.getRoles.mockReturnValue(of([]));
    associations.getAll.mockReturnValue(of([]));

    const { fixture } = await setup();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('aucune association');
  });

  it('affiche « introuvable » sur une erreur 404', async () => {
    users.getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    users.getRoles.mockReturnValue(of([]));
    associations.getAll.mockReturnValue(of([]));

    const { component } = await setup();

    expect(component.error()).toBe('Utilisateur introuvable.');
  });

  it('supprime l’utilisateur après confirmation puis retourne à la liste', async () => {
    users.getById.mockReturnValue(of(user));
    users.getRoles.mockReturnValue(of([]));
    associations.getAll.mockReturnValue(of([]));
    users.remove.mockReturnValue(of(true));
    confirm.confirm.mockReturnValue(of(true));

    const { component, navigate } = await setup();
    component.remove();

    expect(users.remove).toHaveBeenCalledWith(2);
    expect(navigate).toHaveBeenCalledWith('/users');
  });
});
