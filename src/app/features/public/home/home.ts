import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../core/i18n/i18n.service';
import { ExperienceService } from '../../../core/services/experience.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ProjectService } from '../../../core/services/project.service';
import { EducationService } from '../../../core/services/education.service';
import { Lifeline } from '../../../shared/components/lifeline/lifeline';
import { imageSource } from '../../../shared/images';
import { State } from '../../../shared/components/state/state';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Lifeline, State],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly profile = inject(ProfileService);
  protected readonly experiences = inject(ExperienceService);
  protected readonly education = inject(EducationService);
  protected readonly projects = inject(ProjectService);
  protected readonly sources = [this.profile, this.experiences, this.education, this.projects];
  protected readonly src = imageSource;
  protected readonly featured = computed(() =>
    this.projects.value()?.find(({ featured }) => featured),
  );
}
