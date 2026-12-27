import { Injectable } from '@angular/core';
import { Experience } from '../models/experience.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class ExperienceService extends CrudService<Experience> {
  protected readonly path = 'experiences';
}
