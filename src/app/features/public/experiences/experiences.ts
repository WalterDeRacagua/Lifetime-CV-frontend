import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../../../core/i18n/i18n.service';
import { EducationService } from '../../../core/services/education.service';
import { ExperienceService } from '../../../core/services/experience.service';
import { State } from '../../../shared/components/state/state';

@Component({
  selector: 'app-experiences',
  imports: [State],
  templateUrl: './experiences.html',
  styleUrl: './experiences.scss',
})
export class Experiences {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly experiences = inject(ExperienceService);
  protected readonly education = inject(EducationService);
  protected readonly sources = [this.experiences, this.education];

  constructor() {
    // Desde la línea de vida se llega a una etapa concreta
    const stage = inject(Router).currentNavigation()?.extras.state?.['stage'];
    const jump = effect(() => {
      if (!stage || !this.sources.every((source) => source.value())) return;
      jump.destroy();
      // Después de que el router coloque la página arriba
      setTimeout(() => {
        const target = document.getElementById(stage);
        target?.scrollIntoView({ block: 'start' });
        target?.focus({ preventScroll: true });
      }, 60);
    });
  }
}
