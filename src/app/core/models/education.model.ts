import { Content, Translatable } from './content.model';

export interface Education extends Content, Translatable {
  title: string;
  institution: string | null;
  description: string | null;
  kind: 'degree' | 'certification';
  startDate: string | null;
  endDate: string | null;
  url: string | null;
}
