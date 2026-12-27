import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Stats } from '../models/analytics.model';
import { Api } from './api.service';
import { AuthService } from './auth.service';

const PUBLIC_PAGES = ['home', 'experiences', 'projects', 'skills', 'contact', 'cv'];

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly api = inject(Api);
  private readonly auth = inject(AuthService);
  private readonly seen = new Set<string>();

  /** Cuenta cada página una vez por visita y nunca las del propio administrador. */
  track(url: string, language: string): void {
    const path = url.split(/[/?#]/).filter(Boolean)[0] ?? 'home';
    if (!PUBLIC_PAGES.includes(path) || this.seen.has(path) || this.auth.hasSession()) return;
    this.seen.add(path);
    // Si falla no pasa nada: una visita sin contar no debe molestar a quien lee el CV
    this.api
      .send('POST', 'analytics/visit', { path, language })
      .subscribe({ error: () => undefined });
  }

  stats(): Observable<Stats> {
    return this.api.get<Stats>('analytics/stats');
  }
}
