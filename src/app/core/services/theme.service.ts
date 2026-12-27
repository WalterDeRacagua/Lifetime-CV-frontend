import { Injectable, signal } from '@angular/core';
import { storage } from './storage';

export type Theme = 'dark' | 'light';
const KEY = 'lcv-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = document.documentElement;
  readonly theme = signal<Theme>(this.initial());

  constructor() {
    this.apply(this.theme());
    // Si quien aloja la página cambia el tema, el icono lo sigue
    new MutationObserver(() => {
      const current = this.root.dataset['theme'];
      if (current === 'dark' || current === 'light') this.theme.set(current);
    }).observe(this.root, { attributeFilter: ['data-theme'] });
  }

  toggle(): void {
    const next: Theme = this.root.dataset['theme'] === 'dark' ? 'light' : 'dark';
    this.apply(next);
    storage.set(KEY, next);
  }

  private apply(theme: Theme): void {
    this.root.dataset['theme'] = theme;
    // En línea a propósito: Claude fija aquí su propio tema y ganaría a la hoja de estilos
    this.root.style.colorScheme = theme;
    this.theme.set(theme);
  }

  private initial(): Theme {
    const chosen = storage.get(KEY) ?? this.root.dataset['theme'];
    if (chosen === 'dark' || chosen === 'light') return chosen;
    return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
}
