import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Association } from '../core/models';
import { AssociationsService } from '../data/associations.service';
import { ConfirmService } from '../shared/confirm.service';
import { AssociationsList } from './associations-list';

const ASSOCIATIONS: Association[] = [
  { id: 1, name: 'Club Informatique', members: [] },
  {
    id: 2,
    name: 'Club Théâtre',
    members: [{ name: 'Doe', firstname: 'Jane', age: 30, role: 'Présidente' }],
  },
];

describe('AssociationsList', () => {
  const service = { getAll: vi.fn(), remove: vi.fn() };
  const confirm = { confirm: vi.fn() };
  const snackBar = { open: vi.fn() };

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [AssociationsList],
      providers: [
        provideRouter([]),
        { provide: AssociationsService, useValue: service },
        { provide: ConfirmService, useValue: confirm },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AssociationsList);
    await fixture.whenStable();
    return fixture;
  }

  const rows = (element: HTMLElement) => element.querySelectorAll('tr.mat-mdc-row');

  beforeEach(() => {
    for (const mock of [service.getAll, service.remove, confirm.confirm, snackBar.open]) {
      mock.mockReset();
    }
  });

  it('affiche une ligne par association avec le nombre de membres', async () => {
    service.getAll.mockReturnValue(of(ASSOCIATIONS));
    const fixture = await setup();
    expect(rows(fixture.nativeElement)).toHaveLength(2);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Club Théâtre');
  });

  it('filtre par nom', async () => {
    service.getAll.mockReturnValue(of(ASSOCIATIONS));
    const fixture = await setup();

    fixture.componentInstance.filter.set('info');

    expect(fixture.componentInstance.filteredAssociations()).toEqual([ASSOCIATIONS[0]]);
  });

  it('affiche un message quand le chargement échoue', async () => {
    service.getAll.mockReturnValue(throwError(() => new Error('boom')));
    const fixture = await setup();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Impossible de charger les associations',
    );
  });

  it('supprime une association après confirmation', async () => {
    service.getAll.mockReturnValue(of(ASSOCIATIONS));
    service.remove.mockReturnValue(of(true));
    confirm.confirm.mockReturnValue(of(true));
    const fixture = await setup();

    fixture.componentInstance.remove(ASSOCIATIONS[0]);

    expect(service.remove).toHaveBeenCalledWith(1);
    expect(fixture.componentInstance.associations()).toEqual([ASSOCIATIONS[1]]);
  });

  it('ne supprime rien si on annule', async () => {
    service.getAll.mockReturnValue(of(ASSOCIATIONS));
    confirm.confirm.mockReturnValue(of(false));
    const fixture = await setup();

    fixture.componentInstance.remove(ASSOCIATIONS[0]);

    expect(service.remove).not.toHaveBeenCalled();
  });
});
