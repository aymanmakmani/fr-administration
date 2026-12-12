import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Nav } from './nav';

describe('Nav', () => {
  const auth = { logout: vi.fn() };

  beforeEach(async () => {
    auth.logout.mockReset();
    await TestBed.configureTestingModule({
      imports: [Nav],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();
  });

  it('déconnecte l’utilisateur au clic sur « Déconnexion »', async () => {
    const fixture = TestBed.createComponent(Nav);
    await fixture.whenStable();
    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ) as HTMLButtonElement[];
    const logout = buttons.find((button) => button.textContent?.includes('Déconnexion'));

    logout?.click();

    expect(auth.logout).toHaveBeenCalledTimes(1);
  });
});
