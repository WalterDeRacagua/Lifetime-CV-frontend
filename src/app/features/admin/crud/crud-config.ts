import { Validators } from '@angular/forms';
import { Content, Translatable } from '../../../core/models/content.model';

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'number' | 'url' | 'email' | 'checkbox' | 'select' | 'list';
  required?: boolean;
  /** También aparece en las pestañas de inglés, francés y alemán */
  translatable?: boolean;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  hint?: string;
  initial?: unknown;
  /** El campo solo aparece cuando el formulario cumple esto */
  when?: (form: FormValue) => boolean;
}

export interface CrudConfig<T extends Content = Content> {
  title: string;
  add: string;
  empty: string;
  fields: Field[];
  name: (item: T) => string;
  detail: (item: T) => string;
  draft?: (item: T) => boolean;
}

export type FormValue = Record<string, unknown>;

export const validatorsOf = (field: Field) => [
  ...(field.required ? [Validators.required] : []),
  ...(field.type === 'email' ? [Validators.email] : []),
  ...(field.type === 'url' ? [Validators.pattern(/^https?:\/\/\S+$/)] : []),
  ...(field.min !== undefined ? [Validators.min(field.min)] : []),
  ...(field.max !== undefined ? [Validators.max(field.max)] : []),
];

/** Valor de la API → valor que entiende el formulario */
export const toControl = (field: Field, value: unknown): unknown => {
  if (field.type === 'checkbox') return Boolean(value ?? field.initial);
  if (field.type === 'list') return ((value as string[] | null) ?? []).join(', ');
  return value ?? field.initial ?? '';
};

/** Valor del formulario → valor para la API: los campos vacíos se guardan como null */
export const fromControl = (field: Field, value: unknown): unknown => {
  if (field.type === 'checkbox') return value;
  if (field.type === 'number') return Number(value);
  if (field.type === 'list') {
    return String(value)
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
  }
  const text = String(value ?? '').trim();
  return text === '' ? null : text;
};

export type AnyContent = Content & Translatable;
