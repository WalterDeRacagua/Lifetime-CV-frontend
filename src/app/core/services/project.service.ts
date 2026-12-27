import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class ProjectService extends CrudService<Project> {
  protected readonly path = 'projects';

  /** El panel también ve los borradores. */
  override list(): Observable<Project[]> {
    return this.api.get<Project[]>('projects/all');
  }
}
