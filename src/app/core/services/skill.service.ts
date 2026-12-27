import { Injectable } from '@angular/core';
import { Skill } from '../models/skill.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class SkillService extends CrudService<Skill> {
  protected readonly path = 'skills';
}
