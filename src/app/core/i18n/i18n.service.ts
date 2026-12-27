import { computed, effect, Injectable, signal } from '@angular/core';
import { Language, LANGUAGES, Translatable } from '../models/content.model';
import { storage } from '../services/storage';
import { DICTIONARIES } from './dictionaries';

const KEY = 'lcv-language';
const isLanguage = (value: string | null): value is Language =>
  LANGUAGES.includes(value as Language);

@Injectable({ providedIn: 'root' })
export class I18n {
  readonly language = signal<Language>(this.initial());
  /** Textos de la interfaz: en las plantillas, t().nav.home */
  readonly t = computed(() => DICTIONARIES[this.language()]);

  constructor() {
    effect(() => {
      document.documentElement.lang = this.language();
    });
  }

  use(language: string): void {
    if (!isLanguage(language)) return;
    this.language.set(language);
    storage.set(KEY, language);
  }

  /** Campo de un contenido en el idioma actual; si falta la traducción, sale en español. */
  text<T extends Translatable>(item: T, field: keyof T & string): string {
    return item.translations?.[this.language()]?.[field] || String(item[field] ?? '');
  }

  /** «sep 2025», en el idioma actual */
  month(date: string | null): string {
    if (!date) return '';
    const [year, month] = date.split('-').map(Number);
    return new Date(year, month - 1).toLocaleDateString(this.language(), {
      month: 'short',
      year: 'numeric',
    });
  }

  /** Final de una etapa; sin fecha de fin, sigue en marcha */
  until(item: { endDate: string | null; isCurrent?: boolean }): string {
    return item.isCurrent || !item.endDate ? this.t().common.present : this.month(item.endDate);
  }

  private initial(): Language {
    const saved = storage.get(KEY);
    if (isLanguage(saved)) return saved;
    const browser = navigator.language.slice(0, 2);
    return isLanguage(browser) ? browser : 'es';
  }
}
