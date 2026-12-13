import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AssociationsService } from '../data/associations.service';
import { MinutesService } from '../data/minutes.service';
import { RolesService } from '../data/roles.service';
import { ConfirmService } from '../shared/confirm.service';
import { AssociationDetail } from './association-detail';

describe('AssociationDetail', () => {
  const associations = { getById: vi.fn(), getMembers: vi.fn(), getMinutes: vi.fn(), remove: vi.fn() };
  const roles = { getAll: vi.fn() };
  const minutesService = { remove: vi.fn() };
  const confirm = { confirm: vi.fn() };
  const snackBar = { open: vi.fn() };

  const jane = { id: 1, firstname: 'Jane', lastname: 'Doe', age: 30 };
  const bob = { id: 2, firstname: 'Bob', lastname: 'Martin', age: 45 };

  function mockBackend() {
    associations.getById.mockReturnValue(of({ id: 5, name: 'Club Info', members: [] }));
    associations.getMembers.mockReturnValue(of([jane, bob]));
    associations.getMinutes.mockReturnValue(
      of([{ id: 1, date: '12/12/2026', content: 'Budget voté', voters: [jane, bob] }]),
    );
    roles.getAll.mockReturnValue(
      of([
        { idUser: 1, idAssociation: 5, name: 'Présidente' },
        // rôle de Bob mais dans une AUTRE association : ne doit pas apparaître
        { idUser: 2, idAssociation: 9, name: 'Trésorier' },
      ]),
    );
  }

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [AssociationDetail],
      providers: [
        provideRouter([]),
        { provide: AssociationsService, useValue: associations },
        { provide: RolesService, useValue: roles },
        { provide: MinutesService, useValue: minutesService },
        { provide: ConfirmService, useValue: confirm },
        { provide: MatSnackBar, useValue: snackBar },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '5' }) } },
        },
      ],
    }).compileComponents();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AssociationDetail);
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, navigate };
  }

  beforeEach(() => {
    for (const mock of [
      associations.getById,
      associations.getMembers,
      associations.getMinutes,
      associations.remove,
      roles.getAll,
      minutesService.remove,
      confirm.confirm,
      snackBar.open,
    ]) {
      mock.mockReset();
    }
  });

  it('associe chaque membre à son rôle dans cette association seulement', async () => {
    mockBackend();
    const { component } = await setup();

    expect(component.members()).toEqual([
      { ...jane, role: 'Présidente' },
      { ...bob, role: '—' },
    ]);
  });

  it('demande les procès-verbaux de la bonne association', async () => {
    mockBackend();
    await setup();
    expect(associations.getMinutes).toHaveBeenCalledWith(5);
  });

  it('affiche le nom, les membres et les procès-verbaux', async () => {
    mockBackend();
    const { fixture } = await setup();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Club Info');
    expect(text).toContain('Jane Doe');
    expect(text).toContain('Assemblée du 12/12/2026');
  });

  it('affiche « introuvable » sur une erreur 404', async () => {
    mockBackend();
    associations.getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    const { component } = await setup();
    expect(component.error()).toBe('Association introuvable.');
  });

  it('supprime l’association après confirmation puis retourne à la liste', async () => {
    mockBackend();
    associations.remove.mockReturnValue(of(true));
    confirm.confirm.mockReturnValue(of(true));
    const { component, navigate } = await setup();

    component.remove();

    expect(associations.remove).toHaveBeenCalledWith(5);
    expect(navigate).toHaveBeenCalledWith('/associations');
  });

  it('supprime un procès-verbal après confirmation', async () => {
    mockBackend();
    minutesService.remove.mockReturnValue(of(true));
    confirm.confirm.mockReturnValue(of(true));
    const { component } = await setup();

    component.removeMinute(component.minutes()[0]);

    expect(minutesService.remove).toHaveBeenCalledWith(1);
    expect(component.minutes()).toEqual([]);
  });

  it('garde le procès-verbal si on annule', async () => {
    mockBackend();
    confirm.confirm.mockReturnValue(of(false));
    const { component } = await setup();

    component.removeMinute(component.minutes()[0]);

    expect(minutesService.remove).not.toHaveBeenCalled();
    expect(component.minutes()).toHaveLength(1);
  });
});
