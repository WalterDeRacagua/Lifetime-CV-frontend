import { Translatable } from './content.model';

export interface Profile extends Translatable {
  fullName: string;
  headline: string;
  intro: string;
  about: string;
  email: string;
  location: string | null;
  linkedinUrl: string | null;
  githubUsername: string | null;
  availableForWork: boolean;
}
