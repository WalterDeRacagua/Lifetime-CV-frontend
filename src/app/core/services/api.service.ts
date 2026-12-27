import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

interface Envelope<T> {
  data: T;
}

/** Cliente de la API: añade la dirección base y saca `data` del sobre { status, data }. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  get<T>(path: string): Observable<T> {
    return this.http.get<Envelope<T>>(this.url(path)).pipe(map(({ data }) => data));
  }

  /** `withCredentials` envía la cookie de sesión también cuando la API está en otro subdominio. */
  send<T>(
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    withCredentials = false,
  ): Observable<T> {
    return this.http
      .request<Envelope<T> | null>(method, this.url(path), { body, withCredentials })
      .pipe(map((response) => response?.data as T));
  }

  private url(path: string): string {
    return `${environment.apiUrl}/${path}`;
  }
}
