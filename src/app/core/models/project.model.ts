import { Content, Translatable } from './content.model';

export const PROJECT_KINDS = ['work', 'personal', 'university'] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];

export interface Project extends Content, Translatable {
  name: string;
  kind: ProjectKind;
  description: string;
  fullDescription: string | null;
  technologies: string[];
  demoUrl: string | null;
  githubUrl: string | null;
  imageUrls: string[] | null;
  featured: boolean;
  published: boolean;
}
