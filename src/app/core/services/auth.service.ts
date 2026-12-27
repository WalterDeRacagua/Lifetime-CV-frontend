import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';
import { Session } from '../models/user.model';
import { Api } from './api.service';
import { storage } from './storage';

const REFRESH_KEY = 'lcv-refresh';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(Api);
  private readonly refreshToken = signal(storage.get(REFRESH_KEY));
  private refreshing?: Observable<string>;

  /** Dura 15 minutos y solo vive en memoria. */
  readonly accessToken = signal<string | null>(null);
  readonly hasSession = computed(() => this.refreshToken() !== null);

  login(email: string, password: string): Observable<void> {
    return this.api.send<Session>('POST', 'auth/login', { email, password }).pipe(
      tap((session) => {
        this.accessToken.set(session.accessToken);
        this.setRefresh(session.refreshToken);
      }),
      map(() => undefined),
    );
  }

  /** Varias peticiones caducadas a la vez comparten una única renovación. */
  refresh(): Observable<string> {
    const refreshToken = this.refreshToken();
    if (!refreshToken) return throwError(() => new Error('No session'));
    this.refreshing ??= this.api
      .send<{ accessToken: string }>('POST', 'auth/refresh', { refreshToken })
      .pipe(
        map(({ accessToken }) => accessToken),
        tap((token) => this.accessToken.set(token)),
        catchError((error) => {
          if (error.status === 401 || error.status === 400) this.logout();
          return throwError(() => error);
        }),
        finalize(() => (this.refreshing = undefined)),
        shareReplay(1),
      );
    return this.refreshing;
  }

  isAuthenticated(): Observable<boolean> {
    if (this.accessToken()) return of(true);
    if (!this.hasSession()) return of(false);
    return this.refresh().pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }

  logout(): void {
    this.accessToken.set(null);
    this.setRefresh(null);
  }

  private setRefresh(token: string | null): void {
    this.refreshToken.set(token);
    storage.set(REFRESH_KEY, token);
  }
}
