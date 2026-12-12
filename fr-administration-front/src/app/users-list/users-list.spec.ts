import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { User } from '../core/models';
import { UsersService } from '../data/users.service';
import { ConfirmService } from '../shared/confirm.service';
import { UsersList } from './users-list';

const USERS: User[] = [
  { id: 1, firstname: 'John', lastname: 'Doe', age: 30 },
  { id: 2, firstname: 'Jane', lastname: 'Smith', age: 41 },
];

describe('UsersList', () => {
  const service = { getAll: vi.fn(), remove: vi.fn() };
  const confirm = { confirm: vi.fn() };
  const auth = { currentUserId: () => 1, logout: vi.fn() };
  const snackBar = { open: vi.fn() };

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [UsersList],
      providers: [
        provideRouter([]),
        { provide: UsersService, useValue: service },
        { provide: ConfirmService, useValue: confirm },
        { provide: AuthService, useValue: auth },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(UsersList);
    await fixture.whenStable();
    return fixture;
  }

  const rows = (element: HTMLElement) => element.querySelectorAll('tr.mat-mdc-row');

  beforeEach(() => {
    for (const mock of [service.getAll, service.remove, confirm.confirm, auth.logout, snackBar.open]) {
      mock.mockReset();
    }
  });

  it('affiche une ligne par utilisateur', async () => {
    service.getAll.mockReturnValue(of(USERS));
    const fixture = await setup();
    expect(rows(fixture.nativeElement)).toHaveLength(2);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Smith');
  });

  it('filtre la liste quand on tape dans le champ', async () => {
    service.getAll.mockReturnValue(of(USERS));
    const fixture = await setup();

    fixture.componentInstance.filter.set('jane');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.filteredUsers()).toEqual([USERS[1]]);
    expect(rows(fixture.nativeElement)).toHaveLength(1);
  });

  it('affiche un message quand le chargement échoue', async () => {
    service.getAll.mockReturnValue(throwError(() => new Error('boom')));
    const fixture = await setup();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Impossible de charger les utilisateurs',
    );
  });

  it('supprime un utilisateur après confirmation', async () => {
    service.getAll.mockReturnValue(of(USERS));
    service.remove.mockReturnValue(of(true));
    confirm.confirm.mockReturnValue(of(true));
    const fixture = await setup();

    fixture.componentInstance.remove(USERS[1]);

    expect(service.remove).toHaveBeenCalledWith(2);
    expect(fixture.componentInstance.users()).toEqual([USERS[0]]);
    expect(auth.logout).not.toHaveBeenCalled();
  });

  it('ne supprime rien si l’utilisateur annule', async () => {
    service.getAll.mockReturnValue(of(USERS));
    confirm.confirm.mockReturnValue(of(false));
    const fixture = await setup();

    fixture.componentInstance.remove(USERS[1]);

    expect(service.remove).not.toHaveBeenCalled();
    expect(fixture.componentInstance.users()).toHaveLength(2);
  });

  it('déconnecte l’utilisateur qui supprime son propre compte', async () => {
    service.getAll.mockReturnValue(of(USERS));
    service.remove.mockReturnValue(of(true));
    confirm.confirm.mockReturnValue(of(true));
    const fixture = await setup();

    fixture.componentInstance.remove(USERS[0]); // id 1 = utilisateur connecté

    expect(auth.logout).toHaveBeenCalled();
  });
});
