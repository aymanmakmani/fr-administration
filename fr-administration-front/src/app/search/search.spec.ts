import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AssociationsService } from '../data/associations.service';
import { UsersService } from '../data/users.service';
import { Search } from './search';

describe('Search', () => {
  const users = { getById: vi.fn() };
  const associations = { getById: vi.fn() };

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [
        provideRouter([]),
        { provide: UsersService, useValue: users },
        { provide: AssociationsService, useValue: associations },
      ],
    }).compileComponents();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Search);
    await fixture.whenStable();
    return { component: fixture.componentInstance, navigate };
  }

  beforeEach(() => {
    users.getById.mockReset();
    associations.getById.mockReset();
  });

  it('exige un id', async () => {
    const { component } = await setup();
    expect(component.form.invalid).toBe(true);
  });

  it('ouvre la fiche de l’utilisateur trouvé', async () => {
    users.getById.mockReturnValue(of({ id: 3 }));
    const { component, navigate } = await setup();

    component.form.setValue({ kind: 'user', id: 3 });
    component.submit();

    expect(users.getById).toHaveBeenCalledWith(3);
    expect(navigate).toHaveBeenCalledWith('/users/3');
  });

  it('ouvre la fiche de l’association trouvée', async () => {
    associations.getById.mockReturnValue(of({ id: 8 }));
    const { component, navigate } = await setup();

    component.form.setValue({ kind: 'association', id: 8 });
    component.submit();

    expect(associations.getById).toHaveBeenCalledWith(8);
    expect(navigate).toHaveBeenCalledWith('/associations/8');
  });

  it('affiche un message quand rien n’est trouvé (404)', async () => {
    users.getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    const { component, navigate } = await setup();

    component.form.setValue({ kind: 'user', id: 99 });
    component.submit();

    expect(component.error()).toBe("Aucun utilisateur avec l'id 99.");
    expect(navigate).not.toHaveBeenCalled();
  });

  it('accorde le message au féminin pour une association (404)', async () => {
    associations.getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    const { component, navigate } = await setup();

    component.form.setValue({ kind: 'association', id: 42 });
    component.submit();

    expect(component.error()).toBe("Aucune association avec l'id 42.");
    expect(navigate).not.toHaveBeenCalled();
  });
});
