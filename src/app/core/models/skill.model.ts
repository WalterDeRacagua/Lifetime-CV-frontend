import { Content, Translatable } from './content.model';

/** Personal va aparte: cada una es una tarjeta con su icono y un ejemplo que la demuestra. */
export const TECH_CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'AI'] as const;
export type TechCategory = (typeof TECH_CATEGORIES)[number];
export type SkillCategory = TechCategory | 'Personal';

export interface Skill extends Content, Translatable {
  name: string;
  category: SkillCategory;
  years: number;
  usedIn: string | null;
  icon: string | null;
  example: string | null;
}
