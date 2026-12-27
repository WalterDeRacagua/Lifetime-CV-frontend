import { Component, inject, Injector } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PrimeNG } from 'primeng/config';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Toast } from 'primeng/toast';
import { environment } from '../../../../environments/environment';
import { Publisher } from '../../../core/hosted/publisher';
import { AuthService } from '../../../core/services/auth.service';
import { EducationService } from '../../../core/services/education.service';
import { ExperienceService } from '../../../core/services/experience.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ProjectService } from '../../../core/services/project.service';
import { SkillService } from '../../../core/services/skill.service';

const scale = (name: string, steps: number[]) =>
  Object.fromEntries(steps.map((step) => [step, `{${name}.${step}}`]));
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const surface = { 0: '#ffffff', ...scale('neutral', STEPS) };

/** PrimeNG con la misma sobriedad que el resto: grises neutros y esquinas rectas. */
const Neutral = definePreset(Aura, {
  primitive: { borderRadius: { none: '0', xs: '0', sm: '0', md: '0', lg: '0', xl: '0' } },
  semantic: {
    primary: scale('neutral', STEPS),
    colorScheme: { light: { surface }, dark: { surface } },
  },
});

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Toast, ConfirmDialog],
  providers: [MessageService, ConfirmationService],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class AdminLayout {
  private readonly toast = inject(MessageService);
  protected readonly demo = environment.demo;
  protected readonly links = [
    { path: 'dashboard', label: 'Resumen', icon: 'pi-chart-bar' },
    { path: 'messages', label: 'Mensajes', icon: 'pi-envelope' },
    { path: 'profile', label: 'Perfil', icon: 'pi-user' },
    { path: 'experiences', label: 'Experiencia', icon: 'pi-briefcase' },
    { path: 'projects', label: 'Proyectos', icon: 'pi-folder' },
    { path: 'skills', label: 'Habilidades', icon: 'pi-code' },
    { path: 'education', label: 'Formación', icon: 'pi-book' },
  ].filter(({ path }) => !environment.hosted || !['dashboard', 'messages'].includes(path));
  /** Solo en la versión alojada: guarda los cambios publicando la página */
  protected readonly publisher = environment.hosted ? inject(Injector).get(Publisher) : null;
  private readonly loaded = [
    inject(ProfileService),
    inject(ExperienceService),
    inject(ProjectService),
    inject(SkillService),
    inject(EducationService),
  ];
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    // PrimeNG solo se usa en el panel: configurarlo aquí lo deja fuera de la descarga de la web pública
    inject(PrimeNG).setThemeConfig({
      theme: { preset: Neutral, options: { darkModeSelector: '[data-theme="dark"]' } },
    });
  }

  protected discard(): void {
    this.publisher?.discard();
    this.loaded.forEach((service) => service.invalidate());
    this.loaded[0].load();
    this.router.navigate(['/home']);
  }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/home']),
      error: () =>
        this.toast.add({
          severity: 'error',
          summary: 'No se ha podido cerrar la sesión',
          detail: 'Sigue abierta. Comprueba la conexión y prueba otra vez.',
        }),
    });
  }
}
