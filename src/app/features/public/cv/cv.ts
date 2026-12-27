import { Component, computed, inject, Injector, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { I18n } from '../../../core/i18n/i18n.service';
import type { CvDocument } from '../../../core/hosted/cv-pdf';
import { Publisher } from '../../../core/hosted/publisher';
import { Project } from '../../../core/models/project.model';
import { SkillCategory, TECH_CATEGORIES } from '../../../core/models/skill.model';
import { EducationService } from '../../../core/services/education.service';
import { ExperienceService } from '../../../core/services/experience.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ProjectService } from '../../../core/services/project.service';
import { SkillService } from '../../../core/services/skill.service';
import { State } from '../../../shared/components/state/state';

/** El CV en una hoja: texto real, seleccionable y legible por los filtros de selección de personal. */
@Component({
  selector: 'app-cv',
  imports: [State],
  templateUrl: './cv.html',
  styleUrl: './cv.scss',
})
export class Cv {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly profile = inject(ProfileService);
  protected readonly experiences = inject(ExperienceService);
  protected readonly projects = inject(ProjectService);
  protected readonly skills = inject(SkillService);
  protected readonly education = inject(EducationService);
  protected readonly sources = [
    this.profile,
    this.experiences,
    this.projects,
    this.skills,
    this.education,
  ];
  /** Alojada en Claude no se puede imprimir: el PDF se genera en la página */
  protected readonly hosted = environment.hosted ? inject(Injector).get(Publisher) : null;
  protected readonly failed = signal(false);

  protected readonly groups = computed(() =>
    [...TECH_CATEGORIES, 'Personal' as SkillCategory]
      .map((category) => ({
        category,
        names: (this.skills.value() ?? [])
          .filter((skill) => skill.category === category)
          .map((skill) => this.i18n.text(skill, 'name'))
          .join(', '),
      }))
      .filter(({ names }) => names),
  );

  /** Los del trabajo ya se cuentan en la experiencia, y más de tres no caben en una hoja */
  protected readonly selected = computed(() =>
    (this.projects.value() ?? []).filter(({ kind }) => kind !== 'work').slice(0, 3),
  );

  /** En una hoja caben las principales; la lista entera está en Proyectos */
  protected stack({ technologies }: Project): string {
    return technologies.slice(0, 5).join(', ');
  }

  protected plain(url: string): string {
    return decodeURI(url)
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/\/$/, '');
  }

  protected print(): void {
    window.print();
  }

  protected async download(): Promise<void> {
    const cv = this.document();
    const { cvPdf } = await import('../../../core/hosted/cv-pdf');
    const name = cv.name.replace(/\s+/g, '-');
    const ok = await this.hosted?.download(`CV-${name}-${this.i18n.language()}.pdf`, cvPdf(cv));
    this.failed.set(!ok);
  }

  private document(): CvDocument {
    const { i18n, t } = this;
    const person = this.profile.value();
    if (!person) throw new Error('Profile not loaded');
    const github = person.githubUsername && `https://github.com/${person.githubUsername}`;
    return {
      name: person.fullName,
      headline: i18n.text(person, 'headline'),
      contact: [
        ...(person.location ? [{ text: person.location }] : []),
        { text: person.email, link: `mailto:${person.email}` },
        ...[github, person.linkedinUrl]
          .filter((link) => !!link)
          .map((link) => ({ text: this.plain(link as string), link: link as string })),
      ],
      sections: [
        { title: t().cv.profile, text: i18n.text(person, 'about') },
        {
          title: t().nav.experiences,
          entries: (this.experiences.value() ?? []).map((job) => ({
            when: `${i18n.month(job.startDate)} – ${i18n.until(job)}`,
            title: `${i18n.text(job, 'position')}, ${job.company}`,
            text: i18n.text(job, 'description'),
          })),
        },
        {
          title: t().projects.title,
          entries: this.selected().map((project) => ({
            when: project.name,
            text: `${i18n.text(project, 'description')} ${this.stack(project)}.`,
            link: project.demoUrl ?? project.githubUrl ?? undefined,
          })),
        },
        {
          title: t().experiences.education,
          entries: (this.education.value() ?? []).map((item) => ({
            when: item.startDate
              ? `${i18n.month(item.startDate)} – ${i18n.until(item)}`
              : i18n.month(item.endDate),
            title: [i18n.text(item, 'title'), item.institution].filter(Boolean).join(', '),
            text: i18n.text(item, 'description') || undefined,
          })),
        },
        {
          title: t().skills.title,
          entries: this.groups().map(({ category, names }) => ({
            when: t().skills[category],
            text: names,
          })),
        },
      ].filter((section) => !('entries' in section) || section.entries?.length),
    };
  }
}
