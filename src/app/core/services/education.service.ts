import { Injectable } from '@angular/core';
import { Education } from '../models/education.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class EducationService extends CrudService<Education> {
  protected readonly path = 'education';
}
