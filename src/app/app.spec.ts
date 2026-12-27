import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { App } from './app';
import { routes } from './app.routes';
import { demoInterceptor } from './core/demo/demo.interceptor';
import { I18n } from './core/i18n/i18n.service';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { AuthService } from './core/services/auth.service';

/** Recorre la web contra la API en memoria. */
describe('App', () => {
  const visit = async (url: string) => {
    const fixture = TestBed.createComponent(App);
    fixture.autoDetectChanges();
    await TestBed.inject(Router).navigateByUrl(url);
    await vi.waitFor(() => expect(text(fixture.nativeElement)).toContain('Digital55'));
    return fixture.nativeElement as HTMLElement;
  };
  const text = (element: HTMLElement) => element.querySelector('main')?.textContent ?? '';

  beforeEach(() => {
    localStorage.clear();
    window.matchMedia ??= () => ({ matches: false }) as MediaQueryList;
    window.scrollTo = () => undefined;
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor, demoInterceptor])),
      ],
    });
    TestBed.inject(I18n).use('es');
  });

  it('muestra el nombre y la línea de vida en la portada', async () => {
    const page = await visit('/home');
    expect(page.querySelector('h1')?.textContent).toContain('Sergio Sánchez Carrasco');
    await vi.waitFor(() => expect(page.querySelectorAll('app-lifeline li').length).toBe(4));
  });

  it('traduce la interfaz y el contenido', async () => {
    const page = await visit('/experiences');
    TestBed.inject(I18n).use('de');
    await vi.waitFor(() => expect(text(page)).toContain('Berufserfahrung'));
    expect(text(page)).toContain('Softwaretechnik');
  });

  it('usa el español cuando falta una traducción', () => {
    const i18n = TestBed.inject(I18n);
    i18n.use('fr');
    const item = { name: 'Hola', translations: { en: { name: 'Hello' } } };
    expect(i18n.text(item, 'name')).toBe('Hola');
  });

  it('sin sesión, el panel lleva al login', async () => {
    await TestBed.inject(Router).navigateByUrl('/admin/projects');
    expect(TestBed.inject(Router).url).toBe('/admin/login');
  });

  it('al entrar no guarda ningún token en el navegador, y al salir olvida la sesión', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('demo@test.dev', 'demo'));
    expect({ ...localStorage }).toMatchObject({ 'lcv-session': '1' });
    expect(JSON.stringify({ ...localStorage })).not.toContain(auth.accessToken());
    await firstValueFrom(auth.logout());
    expect(auth.hasSession()).toBe(false);
    expect(auth.accessToken()).toBeNull();
    expect(localStorage.getItem('lcv-session')).toBeNull();
  });

  it('la página de privacidad existe en los cuatro idiomas, con quién responde y sin huecos', async () => {
    const page = await visit('/home');
    await TestBed.inject(Router).navigateByUrl('/privacy');
    for (const [language, title] of Object.entries({
      es: 'Privacidad',
      en: 'Privacy',
      fr: 'Confidentialité',
      de: 'Datenschutz',
    })) {
      TestBed.inject(I18n).use(language);
      await vi.waitFor(() => expect(text(page)).toContain(title));
      expect(text(page)).toContain('Sergio Sánchez Carrasco');
      expect(page.querySelectorAll('app-privacy section').length).toBe(5);
      expect(text(page)).not.toMatch(/[{}]/);
    }
  });
});
