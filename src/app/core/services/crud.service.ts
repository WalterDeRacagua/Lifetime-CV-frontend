import { inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Content } from '../models/content.model';
import { Api } from './api.service';
import { Loadable } from './loadable';

export abstract class CrudService<T extends Content> extends Loadable<T[]> {
  protected readonly api = inject(Api);
  protected abstract readonly path: string;

  protected fetch(): Observable<T[]> {
    return this.api.get<T[]>(this.path);
  }

  /** Lista completa para el panel. */
  list(): Observable<T[]> {
    return this.fetch();
  }

  save(id: number | null, data: Partial<T>): Observable<T> {
    const request = id
      ? this.api.send<T>('PUT', `${this.path}/${id}`, data)
      : this.api.send<T>('POST', this.path, data);
    return request.pipe(tap(() => this.invalidate()));
  }

  remove(id: number): Observable<void> {
    return this.api.send<void>('DELETE', `${this.path}/${id}`).pipe(tap(() => this.invalidate()));
  }

  reorder(ids: number[]): Observable<T[]> {
    return this.api
      .send<T[]>('PUT', `${this.path}/order`, { ids })
      .pipe(tap(() => this.invalidate()));
  }
}
