import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { Stats } from '../../../core/models/analytics.model';
import { AnalyticsService } from '../../../core/services/analytics.service';

const PAGES: Record<string, string> = {
  home: 'Inicio',
  experiences: 'Experiencia',
  projects: 'Proyectos',
  skills: 'Habilidades',
  contact: 'Contacto',
  cv: 'CV en PDF',
};
const LANGUAGES: Record<string, string> = {
  es: 'Español',
  en: 'Inglés',
  fr: 'Francés',
  de: 'Alemán',
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  protected readonly demo = environment.demo;
  protected readonly stats = signal<Stats | null>(null);
  protected readonly failed = signal(false);
  private readonly analytics = inject(AnalyticsService);

  protected readonly days = computed(() => {
    const days = this.stats()?.byDay ?? [];
    const top = Math.max(1, ...days.map(({ visits }) => visits));
    return days.map(({ day, visits }) => ({
      label: this.dayName(day),
      visits,
      height: (visits / top) * 100,
    }));
  });

  protected readonly breakdowns = computed(() => {
    const stats = this.stats();
    if (!stats) return [];
    const rows = (items: { name: string; visits: number }[]) => {
      const total = items.reduce((sum, { visits }) => sum + visits, 0);
      return items.map((item) => ({ ...item, share: Math.round((item.visits / total) * 100) }));
    };
    return [
      {
        title: 'Por página',
        rows: rows(stats.byPath.map(({ path, visits }) => ({ name: PAGES[path] ?? path, visits }))),
      },
      {
        title: 'Por idioma',
        rows: rows(
          stats.byLanguage.map(({ language, visits }) => ({
            name: LANGUAGES[language] ?? language,
            visits,
          })),
        ),
      },
    ];
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    this.analytics.stats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => this.failed.set(true),
    });
  }

  private dayName(day: string): string {
    const [year, month, date] = day.split('-').map(Number);
    return new Date(year, month - 1, date).toLocaleDateString('es', {
      day: 'numeric',
      month: 'short',
    });
  }
}
