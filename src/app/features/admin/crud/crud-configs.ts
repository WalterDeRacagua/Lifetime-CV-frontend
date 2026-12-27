import { Education } from '../../../core/models/education.model';
import { Experience } from '../../../core/models/experience.model';
import { Project } from '../../../core/models/project.model';
import { Skill } from '../../../core/models/skill.model';
import { SKILL_ICONS } from '../../../shared/components/skill-icon/skill-icon';
import { CrudConfig, FormValue } from './crud-config';

/** AAAA-MM-DD → MM/AAAA */
const month = (date: string | null) => date?.slice(0, 7).split('-').reverse().join('/') ?? '';

const KINDS = [
  { value: 'work', label: 'En el trabajo' },
  { value: 'personal', label: 'Por mi cuenta' },
  { value: 'university', label: 'En la universidad' },
];

const isPersonal = ({ category }: FormValue) => category === 'Personal';
const isTechnical = (form: FormValue) => !isPersonal(form);

export const EXPERIENCE_CONFIG: CrudConfig<Experience> = {
  title: 'Experiencia',
  add: 'Añadir experiencia',
  empty: 'Todavía no hay experiencia. Añade tu primer trabajo.',
  name: ({ company }) => company,
  detail: ({ position, startDate, endDate, isCurrent }) =>
    `${position}, ${month(startDate)} – ${isCurrent ? 'actualidad' : month(endDate)}`,
  fields: [
    { key: 'company', label: 'Empresa', type: 'text', required: true },
    { key: 'position', label: 'Puesto', type: 'text', required: true, translatable: true },
    {
      key: 'startDate',
      label: 'Inicio',
      type: 'date',
      required: true,
      hint: 'La web muestra el mes y el año',
    },
    { key: 'endDate', label: 'Fin', type: 'date', hint: 'Vacío si sigues ahí' },
    { key: 'location', label: 'Lugar', type: 'text' },
    { key: 'isCurrent', label: 'Es mi trabajo actual', type: 'checkbox' },
    {
      key: 'description',
      label: 'Descripción',
      type: 'textarea',
      required: true,
      translatable: true,
    },
  ],
};

export const PROJECT_CONFIG: CrudConfig<Project> = {
  title: 'Proyectos',
  add: 'Añadir proyecto',
  empty: 'Todavía no hay proyectos. Añade el primero.',
  name: ({ name }) => name,
  detail: ({ kind, technologies }) =>
    [KINDS.find(({ value }) => value === kind)?.label, ...technologies].join(', '),
  draft: ({ published }) => !published,
  fields: [
    { key: 'name', label: 'Nombre', type: 'text', required: true },
    {
      key: 'kind',
      label: 'Dónde lo has hecho',
      type: 'select',
      required: true,
      initial: 'personal',
      options: KINDS,
      hint: 'El CV en PDF enseña los tres primeros que no son del trabajo',
    },
    { key: 'description', label: 'Resumen', type: 'text', required: true, translatable: true },
    { key: 'fullDescription', label: 'Descripción completa', type: 'textarea', translatable: true },
    {
      key: 'technologies',
      label: 'Tecnologías',
      type: 'list',
      required: true,
      hint: 'Separadas por comas',
    },
    {
      key: 'imageUrls',
      label: 'Imágenes',
      type: 'list',
      hint: 'URL o ruta dentro de public/. La primera es la portada',
    },
    { key: 'demoUrl', label: 'Enlace para visitarlo', type: 'url' },
    { key: 'githubUrl', label: 'Enlace al código', type: 'url' },
    { key: 'published', label: 'Publicado', type: 'checkbox', initial: true },
    {
      key: 'featured',
      label: 'Destacado: en la portada y el primero en Proyectos',
      type: 'checkbox',
    },
  ],
};

export const SKILL_CONFIG: CrudConfig<Skill> = {
  title: 'Habilidades',
  add: 'Añadir habilidad',
  empty: 'Todavía no hay habilidades. Añade la primera.',
  name: ({ name }) => name,
  detail: ({ category, usedIn, example, years }) =>
    [
      { Personal: 'Personal', AI: 'Inteligencia artificial', Database: 'Bases de datos' }[
        category as string
      ] ?? category,
      (category === 'Personal' ? example : usedIn) ?? '',
      years && category !== 'Personal' ? `${years} ${years === 1 ? 'año' : 'años'}` : '',
    ]
      .filter(Boolean)
      .join(', '),
  fields: [
    { key: 'name', label: 'Nombre', type: 'text', required: true, translatable: true },
    {
      key: 'category',
      label: 'Área',
      type: 'select',
      required: true,
      initial: 'Frontend',
      options: [
        { value: 'Frontend', label: 'Frontend' },
        { value: 'Backend', label: 'Backend' },
        { value: 'Database', label: 'Bases de datos' },
        { value: 'DevOps', label: 'DevOps' },
        { value: 'AI', label: 'Inteligencia artificial' },
        { value: 'Personal', label: 'Personal' },
      ],
    },
    {
      key: 'usedIn',
      label: 'Dónde la has usado',
      type: 'text',
      translatable: true,
      hint: 'Por ejemplo: Universidad, Digital55',
      when: isTechnical,
    },
    {
      key: 'icon',
      label: 'Dibujo',
      type: 'select',
      initial: 'communication',
      options: Object.entries(SKILL_ICONS).map(([value, { label }]) => ({ value, label })),
      when: isPersonal,
    },
    {
      key: 'example',
      label: 'Un ejemplo que lo demuestre',
      type: 'textarea',
      translatable: true,
      hint: 'Algo que hayas hecho, en una o dos frases',
      when: isPersonal,
    },
    {
      key: 'years',
      label: 'Años de uso',
      hint: '0 para no mostrarlos',
      type: 'number',
      required: true,
      min: 0,
      max: 60,
      initial: 0,
      when: isTechnical,
    },
  ],
};

export const EDUCATION_CONFIG: CrudConfig<Education> = {
  title: 'Formación',
  add: 'Añadir formación',
  empty: 'Todavía no hay formación. La sección aparecerá en la web cuando añadas la primera.',
  name: ({ title }) => title,
  detail: ({ institution, startDate, endDate }) =>
    [institution, [month(startDate), month(endDate) || 'actualidad'].filter(Boolean).join(' – ')]
      .filter(Boolean)
      .join(', '),
  fields: [
    { key: 'title', label: 'Título', type: 'text', required: true, translatable: true },
    { key: 'institution', label: 'Centro', type: 'text' },
    { key: 'description', label: 'Descripción', type: 'textarea', translatable: true },
    {
      key: 'kind',
      label: 'Tipo',
      type: 'select',
      required: true,
      initial: 'degree',
      options: [
        { value: 'degree', label: 'Estudios' },
        { value: 'certification', label: 'Certificación' },
      ],
    },
    { key: 'url', label: 'Enlace al certificado', type: 'url' },
    { key: 'startDate', label: 'Inicio', type: 'date' },
    { key: 'endDate', label: 'Fin', type: 'date', hint: 'Vacío si sigues estudiando' },
  ],
};
