import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';
import { Session } from '../models/user.model';
import { Api } from './api.service';
import { storage } from './storage';

// La sesión está en una cookie que JavaScript no puede leer. Esto solo recuerda que existe
const KEY = 'lcv-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(Api);
  private refreshing?: Observable<string>;

  /** Dura 15 minutos y solo vive en memoria. */
  readonly accessToken = signal<string | null>(null);
  private readonly remembered = signal(storage.get(KEY) !== null);
  readonly hasSession = this.remembered.asReadonly();

  login(email: string, password: string): Observable<void> {
    return this.api.send<Session>('POST', 'auth/login', { email, password }, true).pipe(
      tap((session) => {
        this.accessToken.set(session.accessToken);
        this.remember(true);
      }),
      map(() => undefined),
    );
  }

  /** Varias peticiones caducadas a la vez comparten una única renovación. */
  refresh(): Observable<string> {
    if (!this.hasSession()) return throwError(() => new Error('No session'));
    this.refreshing ??= this.api
      .send<{ accessToken: string }>('POST', 'auth/refresh', undefined, true)
      .pipe(
        map(({ accessToken }) => accessToken),
        tap((token) => this.accessToken.set(token)),
        catchError((error) => {
          if (error.status === 401) this.forget();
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

  /** El servidor borra la sesión. Si no responde, falla: la cookie seguiría abriendo el panel. */
  logout(): Observable<void> {
    return this.api
      .send<void>('POST', 'auth/logout', undefined, true)
      .pipe(tap(() => this.forget()));
  }

  private forget(): void {
    this.accessToken.set(null);
    this.remember(false);
  }

  private remember(open: boolean): void {
    this.remembered.set(open);
    storage.set(KEY, open ? '1' : null);
  }
}
