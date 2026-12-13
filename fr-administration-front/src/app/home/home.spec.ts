import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Home } from './home';

describe('Home', () => {
  it('affiche l’id de l’utilisateur connecté et les raccourcis', async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), { provide: AuthService, useValue: { currentUserId: () => 12 } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('n°12');
    expect(element.querySelectorAll('a.shortcut')).toHaveLength(4);
  });
});
