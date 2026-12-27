import { Component, computed, input } from '@angular/core';

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const ellipse = (x: number, y: number, rx: number, ry: number) =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

/** Dibujos propios a una línea, en un lienzo de 48 × 48. La etiqueta es la del desplegable del panel. */
export const SKILL_ICONS: Record<string, { label: string; path: string }> = {
  communication: {
    label: 'Conversación',
    path: 'M4 8h27v18H17l-7 7v-7H4zM36 17h8v18h-5v7l-7-7H20v-4',
  },
  team: {
    label: 'Equipo',
    path:
      [
        [24, 7],
        [38.7, 15.5],
        [38.7, 32.5],
        [24, 41],
        [9.3, 32.5],
        [9.3, 15.5],
      ]
        .map(([x, y]) => circle(x, y, 4))
        .join('') +
      'M27.5 9l7.7 4.5M38.7 19.5v9M35.2 34.5l-7.7 4.5M20.5 39l-7.7-4.5M9.3 28.5v-9M12.8 13.5l7.7-4.5',
  },
  leadership: {
    label: 'Cima con bandera',
    path: 'M3 42l17-23 9 12 5-6 11 17zM20 19V5h12l-4 4 4 4H20',
  },
  curiosity: { label: 'Brújula', path: `${circle(24, 24, 19)}M33 15l-5.5 12.5L15 33l5.5-12.5z` },
  joy: {
    label: 'Sol',
    path: 'M3 36h42M13 36a11 11 0 0 1 22 0M24 18V8M11.3 23.3l-7-7M36.7 23.3l7-7M10 42h28',
  },
  calm: {
    label: 'Ondas de agua',
    path: `${ellipse(24, 33, 5, 2)}${ellipse(24, 33, 13, 5.5)}${ellipse(24, 33, 21, 9)}M24 5c4 5.5 5.5 8 5.5 10.5a5.5 5.5 0 0 1-11 0C18.5 13 20 10.5 24 5z`,
  },
  idea: {
    label: 'Bombilla',
    path: 'M17 34c0-5-7-8-7-16a14 14 0 0 1 28 0c0 8-7 11-7 16zM18 39h12M20 44h8M24 34V22l-4-4M24 22l4-4',
  },
  time: { label: 'Reloj', path: `${circle(24, 24, 19)}M24 12v12l8 6` },
  detail: { label: 'Lupa', path: `${circle(20, 20, 14)}M30 30l14 14M13 20a7 7 0 0 1 7-7` },
};

/** Dibujo de una habilidad personal. Es decorativo: el nombre va siempre escrito al lado. */
@Component({
  selector: 'app-skill-icon',
  template: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <path [attr.d]="path()" pathLength="1" />
  </svg>`,
  styleUrl: './skill-icon.scss',
})
export class SkillIcon {
  readonly name = input<string | null>();
  protected readonly path = computed(
    () => (SKILL_ICONS[this.name() ?? ''] ?? SKILL_ICONS['communication']).path,
  );
}
