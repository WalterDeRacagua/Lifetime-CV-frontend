import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GithubSummary } from '../models/analytics.model';
import { Api } from './api.service';
import { Loadable } from './loadable';

@Injectable({ providedIn: 'root' })
export class GithubService extends Loadable<GithubSummary> {
  private readonly api = inject(Api);

  protected fetch(): Observable<GithubSummary> {
    return this.api.get<GithubSummary>('analytics/github');
  }
}
