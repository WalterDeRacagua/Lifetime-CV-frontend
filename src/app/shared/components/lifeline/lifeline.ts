import { Component, computed, ElementRef, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../core/i18n/i18n.service';
import { Education } from '../../../core/models/education.model';
import { Experience } from '../../../core/models/experience.model';
import { fractionalYear } from '../../dates';

interface Stage {
  /** También es el id de la etapa en la página de experiencia */
  key: string;
  name: string;
  detail: string;
  text: string;
  start: string;
  end: string | null;
  study: boolean;
}

/** Estudios y trabajos a escala, uno por fila, hasta el día de hoy. */
@Component({
  selector: 'app-lifeline',
  imports: [RouterLink],
  templateUrl: './lifeline.html',
  styleUrl: './lifeline.scss',
  host: { '(document:keydown.escape)': 'close()', '(document:pointerdown)': 'outside($event)' },
})
export class Lifeline {
  readonly experiences = input.required<Experience[]>();
  readonly education = input.required<Education[]>();

  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly open = signal<string | null>(null);
  /** Abierta con un clic: no se cierra al apartar el ratón */
  private pinned = false;
  private timer?: ReturnType<typeof setTimeout>;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly now = fractionalYear(new Date());

  private readonly stages = computed<Stage[]>(() =>
    [
      ...this.education()
        .filter((item) => item.startDate)
        .map((item) => ({
          key: `e${item.id}`,
          name: this.i18n.text(item, 'title'),
          detail: item.institution ?? '',
          text: this.i18n.text(item, 'description'),
          start: item.startDate as string,
          end: item.endDate,
          study: true,
        })),
      ...this.experiences().map((job) => ({
        key: `j${job.id}`,
        name: job.company,
        detail: this.i18n.text(job, 'position'),
        text: this.i18n.text(job, 'description'),
        start: job.startDate,
        end: job.isCurrent ? null : job.endDate,
        study: false,
      })),
    ].sort((a, b) => a.start.localeCompare(b.start)),
  );

  private readonly first = computed(() =>
    Math.floor(Math.min(this.now - 1, ...this.stages().map(({ start }) => fractionalYear(start)))),
  );

  protected readonly ticks = computed(() =>
    Array.from({ length: Math.floor(this.now) - this.first() + 1 }, (_, index) => ({
      year: this.first() + index,
      left: this.position(this.first() + index),
    })),
  );

  protected readonly rows = computed(() =>
    this.stages().map((stage) => {
      const left = this.position(fractionalYear(stage.start));
      const right = stage.end ? this.position(fractionalYear(stage.end)) : 100;
      return {
        ...stage,
        left,
        width: Math.max(right - left, 1.2),
        // El nombre va dentro de la barra si cabe y, si no, a su izquierda
        inside: left < 45,
        period: `${this.i18n.month(stage.start)} – ${this.i18n.until({ endDate: stage.end })}`,
      };
    }),
  );

  protected enter(event: PointerEvent, key: string): void {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(this.timer);
    if (this.open() === key) return;
    this.pinned = false;
    this.open.set(key);
  }

  protected leave(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || this.pinned) return;
    // Un margen para llegar con el ratón hasta «Ver más»
    this.timer = setTimeout(() => this.close(), 180);
  }

  protected toggle(key: string): void {
    if (this.open() === key && this.pinned) return this.close();
    this.pinned = true;
    this.open.set(key);
  }

  protected close(): void {
    clearTimeout(this.timer);
    this.pinned = false;
    this.open.set(null);
  }

  protected outside(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  private position(year: number): number {
    return Math.min(100, Math.max(0, ((year - this.first()) / (this.now - this.first())) * 100));
  }
}
