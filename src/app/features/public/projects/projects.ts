import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { I18n } from '../../../core/i18n/i18n.service';
import { Project, PROJECT_KINDS } from '../../../core/models/project.model';
import { GithubService } from '../../../core/services/github.service';
import { ProjectService } from '../../../core/services/project.service';
import { imageSource } from '../../../shared/images';
import { State } from '../../../shared/components/state/state';

@Component({
  selector: 'app-projects',
  imports: [State],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly projects = inject(ProjectService);
  protected readonly github = inject(GithubService);
  protected readonly src = imageSource;
  protected readonly selected = signal<Project | null>(null);
  protected readonly featured = computed(
    () => this.projects.value()?.filter((p) => p.featured) ?? [],
  );
  /** El resto, por dónde se hicieron. La columna de la imagen solo existe si alguno del grupo tiene. */
  protected readonly groups = computed(() =>
    PROJECT_KINDS.map((kind) => {
      const projects =
        this.projects.value()?.filter((p) => !p.featured && (p.kind ?? 'personal') === kind) ?? [];
      return { kind, projects, images: projects.some((p) => p.imageUrls?.length) };
    }).filter(({ projects }) => projects.length),
  );
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // GitHub es un extra: si no responde, la sección simplemente no aparece
    this.github.load();
  }

  protected open(project: Project): void {
    this.selected.set(project);
    this.dialog().nativeElement.showModal();
  }

  protected close(event?: Event): void {
    if (event && event.target !== this.dialog().nativeElement) return;
    this.dialog().nativeElement.close();
  }

  protected date(value: string): string {
    return new Date(value).toLocaleDateString(this.i18n.language(), {
      month: 'short',
      year: 'numeric',
    });
  }
}
