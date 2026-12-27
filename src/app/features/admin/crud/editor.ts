import { Component, computed, input, OnInit, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Translatable, Translations } from '../../../core/models/content.model';
import { Field, FormValue, fromControl, toControl, validatorsOf } from './crud-config';

const TRANSLATED = [
  { code: 'en', label: 'Inglés' },
  { code: 'fr', label: 'Francés' },
  { code: 'de', label: 'Alemán' },
];

/** Formulario que se dibuja a partir de una lista de campos, con una pestaña por idioma. */
@Component({
  selector: 'app-editor',
  imports: [ReactiveFormsModule],
  templateUrl: './editor.html',
  styleUrl: './editor.scss',
  host: { '[id]': 'uid' },
})
export class Editor implements OnInit {
  readonly fields = input.required<Field[]>();
  readonly value = input<(Translatable & object) | null>(null);
  readonly saving = input(false);
  readonly cancellable = input(true);
  readonly save = output<FormValue>();
  readonly dismiss = output();

  protected readonly uid = `editor-${Math.random().toString(36).slice(2, 8)}`;
  protected readonly language = signal('es');
  protected readonly translatable = computed(() =>
    this.fields().filter((field) => field.translatable),
  );
  protected readonly tabs = [{ code: 'es', label: 'Español' }, ...TRANSLATED];
  protected form = new FormGroup<Record<string, FormControl>>({});

  ngOnInit(): void {
    const value = (this.value() ?? {}) as FormValue & Translatable;
    for (const field of this.fields()) {
      this.form.addControl(
        field.key,
        new FormControl(toControl(field, value[field.key]), validatorsOf(field)),
      );
      if (!field.translatable) continue;
      for (const { code } of TRANSLATED) {
        this.form.addControl(
          `${code}:${field.key}`,
          new FormControl(value.translations?.[code]?.[field.key] ?? ''),
        );
      }
    }
  }

  protected shown(field: Field): boolean {
    return field.when?.(this.form.getRawValue()) ?? true;
  }

  protected error(field: Field): string {
    const control = this.form.controls[field.key];
    if (!control.touched || !control.errors) return '';
    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['pattern']) return 'Debe empezar por http:// o https://';
    if (control.errors['email']) return 'Revisa el correo electrónico';
    return `Debe estar entre ${field.min} y ${field.max}`;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.language.set('es');
      const first = this.fields().find(({ key }) => this.form.controls[key].invalid);
      setTimeout(() => document.getElementById(`${this.uid}-${first?.key}`)?.focus());
      return;
    }
    const raw = this.form.getRawValue();
    const data: FormValue = {};
    for (const field of this.fields()) data[field.key] = fromControl(field, raw[field.key]);
    if (this.translatable().length) {
      const translations: Translations = {};
      for (const { code } of TRANSLATED) {
        const texts = this.translatable()
          .map(({ key }) => [key, String(raw[`${code}:${key}`] ?? '').trim()])
          .filter(([, text]) => text);
        if (texts.length) translations[code] = Object.fromEntries(texts);
      }
      data['translations'] = translations;
    }
    this.save.emit(data);
  }
}
