import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AssociationsService } from '../data/associations.service';
import { MinutesService } from '../data/minutes.service';
import { MinuteForm } from './minute-form';

describe('MinuteForm', () => {
  const associations = { getById: vi.fn(), getMembers: vi.fn() };
  const minutes = { create: vi.fn() };
  const snackBar = { open: vi.fn() };

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [MinuteForm],
      providers: [
        provideRouter([]),
        { provide: AssociationsService, useValue: associations },
        { provide: MinutesService, useValue: minutes },
        { provide: MatSnackBar, useValue: snackBar },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '5' }) } },
        },
      ],
    }).compileComponents();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(MinuteForm);
    await fixture.whenStable();
    return { component: fixture.componentInstance, navigate };
  }

  beforeEach(() => {
    for (const mock of [associations.getById, associations.getMembers, minutes.create, snackBar.open]) {
      mock.mockReset();
    }
    associations.getById.mockReturnValue(of({ id: 5, name: 'Club Info', members: [] }));
    associations.getMembers.mockReturnValue(
      of([{ id: 1, firstname: 'Jane', lastname: 'Doe', age: 30 }]),
    );
  });

  it('charge les membres de l’association pour le choix des votants', async () => {
    const { component } = await setup();
    expect(component.associationName()).toBe('Club Info');
    expect(component.members()).toHaveLength(1);
  });

  it('exige une date et un contenu', async () => {
    const { component } = await setup();
    expect(component.form.invalid).toBe(true);
  });

  it('envoie la date au format JJ/MM/AAAA puis retourne à la fiche', async () => {
    minutes.create.mockReturnValue(of({ id: 1 }));
    const { component, navigate } = await setup();

    component.form.setValue({ date: '2026-12-12', content: ' Budget voté ', idVoters: [1] });
    component.submit();

    expect(minutes.create).toHaveBeenCalledWith({
      content: 'Budget voté',
      idVoters: [1],
      date: '12/12/2026',
      idAssociation: 5,
    });
    expect(navigate).toHaveBeenCalledWith('/associations/5');
  });

  it('affiche une erreur si le backend refuse (ex. votant non membre)', async () => {
    minutes.create.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));
    const { component } = await setup();

    component.form.setValue({ date: '2026-12-12', content: 'PV', idVoters: [1] });
    component.submit();

    expect(component.error()).toContain('400');
  });
});
