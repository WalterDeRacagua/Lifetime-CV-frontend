import { Routes } from '@angular/router';
import { environment } from '../../../environments/environment';
import { EducationService } from '../../core/services/education.service';
import { ExperienceService } from '../../core/services/experience.service';
import { ProjectService } from '../../core/services/project.service';
import { SkillService } from '../../core/services/skill.service';
import { CrudConfig } from './crud/crud-config';
import {
  EDUCATION_CONFIG,
  EXPERIENCE_CONFIG,
  PROJECT_CONFIG,
  SKILL_CONFIG,
} from './crud/crud-configs';

const crud = (path: string, service: unknown, config: unknown) => ({
  path,
  loadComponent: () => import('./crud/crud').then((m) => m.Crud),
  data: { service, config: config as CrudConfig },
});

export const adminRoutes: Routes = [
  { path: '', redirectTo: environment.hosted ? 'experiences' : 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  { path: 'profile', loadComponent: () => import('./profile/profile').then((m) => m.AdminProfile) },
  crud('experiences', ExperienceService, EXPERIENCE_CONFIG),
  crud('projects', ProjectService, PROJECT_CONFIG),
  crud('skills', SkillService, SKILL_CONFIG),
  crud('education', EducationService, EDUCATION_CONFIG),
  {
    path: 'messages',
    loadComponent: () => import('./messages/messages').then((m) => m.AdminMessages),
  },
];
