import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AssociationsService } from '../data/associations.service';
import { RolesService } from '../data/roles.service';
import { UsersService } from '../data/users.service';
import { AssociationForm } from './association-form';

const JANE = { id: 1, firstname: 'Jane', lastname: 'Doe', age: 30 };
const BOB = { id: 2, firstname: 'Bob', lastname: 'Martin', age: 45 };
const CLARA = { id: 3, firstname: 'Clara', lastname: 'Roux', age: 28 };

describe('AssociationForm', () => {
  const associations = { create: vi.fn(), update: vi.fn(), getById: vi.fn(), getMembers: vi.fn() };
  const roles = { getAll: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() };
  const users = { getAll: vi.fn() };
  const snackBar = { open: vi.fn() };

  async function setup(id: string | null) {
    await TestBed.configureTestingModule({
      imports: [AssociationForm],
      providers: [
        provideRouter([]),
        { provide: AssociationsService, useValue: associations },
        { provide: RolesService, useValue: roles },
        { provide: UsersService, useValue: users },
        { provide: MatSnackBar, useValue: snackBar },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
      ],
    }).compileComponents();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AssociationForm);
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, navigate };
  }

  function fillMember(component: AssociationForm, idUser: number, role: string) {
    component.addMember();
    component.members.at(-1).setValue({ idUser, role });
  }

  beforeEach(() => {
    for (const mock of [
      ...Object.values(associations),
      ...Object.values(roles),
      ...Object.values(users),
      snackBar.open,
    ]) {
      mock.mockReset();
    }
    users.getAll.mockReturnValue(of([JANE, BOB, CLARA]));
  });

  describe('création', () => {
    it('exige un nom', async () => {
      const { component } = await setup(null);
      expect(component.form.controls.name.hasError('required')).toBe(true);
      expect(component.form.invalid).toBe(true);
    });

    it('refuse le même utilisateur deux fois', async () => {
      const { component } = await setup(null);
      component.form.controls.name.setValue('Club');
      fillMember(component, 1, 'Président');
      fillMember(component, 1, 'Trésorier');
      expect(component.members.hasError('duplicateUser')).toBe(true);
      expect(component.form.invalid).toBe(true);
      expect(component.isTaken(1, 1)).toBe(true);
      expect(component.isTaken(2, 1)).toBe(false);
    });

    it('crée l’association PUIS un rôle par membre avec l’id obtenu', async () => {
      associations.create.mockReturnValue(of({ id: 42, name: 'Club', members: [] }));
      roles.create.mockReturnValue(of({}));
      const { component, navigate } = await setup(null);

      component.form.controls.name.setValue('  Club  ');
      fillMember(component, 1, ' Président ');
      fillMember(component, 2, 'Trésorier');
      component.submit();

      expect(associations.create).toHaveBeenCalledWith({ name: 'Club', idUsers: [1, 2] });
      expect(roles.create).toHaveBeenCalledWith({ name: 'Président', idUser: 1, idAssociation: 42 });
      expect(roles.create).toHaveBeenCalledWith({ name: 'Trésorier', idUser: 2, idAssociation: 42 });
      expect(navigate).toHaveBeenCalledWith('/associations/42');
    });

    it('fonctionne aussi sans aucun membre', async () => {
      associations.create.mockReturnValue(of({ id: 7, name: 'Vide', members: [] }));
      const { component, navigate } = await setup(null);

      component.form.controls.name.setValue('Vide');
      component.submit();

      expect(roles.create).not.toHaveBeenCalled();
      expect(navigate).toHaveBeenCalledWith('/associations/7');
    });

    it('affiche une erreur si le backend refuse', async () => {
      associations.create.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));
      const { component } = await setup(null);

      component.form.controls.name.setValue('Club');
      component.submit();

      expect(component.error()).toContain('400');
      expect(component.saving()).toBe(false);
    });
  });

  describe('modification', () => {
    function mockExisting() {
      associations.getById.mockReturnValue(of({ id: 5, name: 'Club Info', members: [] }));
      associations.getMembers.mockReturnValue(of([JANE, BOB]));
      roles.getAll.mockReturnValue(
        of([
          { idUser: 1, idAssociation: 5, name: 'Président' },
          { idUser: 2, idAssociation: 5, name: 'Trésorier' },
          { idUser: 3, idAssociation: 99, name: 'Autre asso' },
        ]),
      );
      associations.update.mockReturnValue(of({ id: 5 }));
      roles.create.mockReturnValue(of({}));
      roles.update.mockReturnValue(of({}));
      roles.remove.mockReturnValue(of(true));
    }

    it('pré-remplit le nom, les membres et leurs rôles', async () => {
      mockExisting();
      const { component } = await setup('5');
      expect(component.form.controls.name.value).toBe('Club Info');
      expect(component.members.getRawValue()).toEqual([
        { idUser: 1, role: 'Président' },
        { idUser: 2, role: 'Trésorier' },
      ]);
    });

    it('n’envoie que les requêtes de rôles nécessaires', async () => {
      mockExisting();
      const { component, navigate } = await setup('5');

      component.members.at(0).controls.role.setValue('Secrétaire'); // rôle modifié
      component.removeMember(1); // Bob retiré
      fillMember(component, 3, 'Membre'); // Clara ajoutée
      component.submit();

      expect(associations.update).toHaveBeenCalledWith(5, { name: 'Club Info', idUsers: [1, 3] });
      expect(roles.update).toHaveBeenCalledWith(1, 5, 'Secrétaire');
      expect(roles.remove).toHaveBeenCalledWith(2, 5);
      expect(roles.create).toHaveBeenCalledWith({ name: 'Membre', idUser: 3, idAssociation: 5 });
      expect(navigate).toHaveBeenCalledWith('/associations/5');
    });

    it('n’appelle pas /roles quand seul le nom change', async () => {
      mockExisting();
      const { component } = await setup('5');

      component.form.controls.name.setValue('Nouveau nom');
      component.submit();

      expect(associations.update).toHaveBeenCalledWith(5, { name: 'Nouveau nom', idUsers: [1, 2] });
      expect(roles.create).not.toHaveBeenCalled();
      expect(roles.update).not.toHaveBeenCalled();
      expect(roles.remove).not.toHaveBeenCalled();
    });

    it('affiche « introuvable » sur une 404', async () => {
      mockExisting();
      associations.getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
      const { component } = await setup('5');
      expect(component.error()).toBe('Association introuvable.');
    });
  });
});
