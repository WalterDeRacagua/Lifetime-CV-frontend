import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Profile } from '../models/profile.model';
import { Api } from './api.service';
import { Loadable } from './loadable';

@Injectable({ providedIn: 'root' })
export class ProfileService extends Loadable<Profile> {
  private readonly api = inject(Api);

  protected fetch(): Observable<Profile> {
    return this.api.get<Profile>('profile');
  }

  save(data: Partial<Profile>): Observable<Profile> {
    return this.api.send<Profile>('PUT', 'profile', data).pipe(tap(() => this.invalidate()));
  }
}
