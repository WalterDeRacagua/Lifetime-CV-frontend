export const LANGUAGES = ['es', 'en', 'fr', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];

/** El español es el texto base; el resto de idiomas vive aquí. */
export type Translations = Partial<Record<string, Partial<Record<string, string>>>>;

export interface Content {
  id: number;
  order: number;
}

export interface Translatable {
  translations?: Translations | null;
}
