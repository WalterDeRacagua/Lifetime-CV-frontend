import { Content, Translatable } from './content.model';

export interface Experience extends Content, Translatable {
  company: string;
  position: string;
  description: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
}
