import { ContactMessage } from '../models/contact-message.model';
import { Content } from '../models/content.model';
import seed from './content.json';

type Row = Content & Record<string, unknown>;

/** Todo lo que se edita desde el panel, en un solo objeto. */
export interface CvContent {
  profile: object;
  experiences: object[];
  projects: object[];
  skills: object[];
  education: object[];
}

const RESOURCES = ['experiences', 'projects', 'skills', 'education'] as const;
const tables: Record<string, Row[]> = {};
let profile: object = {};
let nextId = 1;

export function loadContent(content: CvContent): void {
  profile = structuredClone(content.profile);
  for (const resource of RESOURCES) {
    tables[resource] = content[resource].map(
      (row, index) => ({ ...structuredClone(row), id: nextId++, order: index + 1 }) as Row,
    );
  }
}

/** El contenido actual sin ids ni orden: la posición en cada lista ya dice el orden. */
export function currentContent(): CvContent {
  const rows = Object.fromEntries(
    RESOURCES.map((resource) => [
      resource,
      sorted(tables[resource]).map((row) =>
        Object.fromEntries(Object.entries(row).filter(([key]) => key !== 'id' && key !== 'order')),
      ),
    ]),
  );
  return structuredClone({ profile, ...rows }) as CvContent;
}

loadContent(seed);

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

let messages: ContactMessage[] = [
  {
    id: 1,
    name: 'Mensaje de ejemplo',
    email: 'ejemplo@example.com',
    subject: 'Así llegan los mensajes',
    message:
      'Este texto es de muestra. Escribe algo en la página de contacto y aparecerá aquí, sin leer.',
    isRead: false,
    createdAt: daysAgo(1).toISOString(),
  },
];

const byDay = Array.from({ length: 30 }, (_, index) => ({
  day: daysAgo(29 - index).toLocaleDateString('sv'),
  visits: Math.round(6 + 4 * Math.sin(index / 2.3) + index / 5),
}));
const total = byDay.reduce((sum, { visits }) => sum + visits, 0);
const share = (part: number) => Math.round(total * part);

const stats = () => ({
  totalVisits: total,
  visitsLast30Days: total,
  unreadMessages: messages.filter(({ isRead }) => !isRead).length,
  byDay,
  byPath: [
    { path: 'home', visits: share(0.44) },
    { path: 'projects', visits: share(0.24) },
    { path: 'experiences', visits: share(0.18) },
    { path: 'skills', visits: share(0.14) },
  ],
  byLanguage: [
    { language: 'es', visits: share(0.66) },
    { language: 'en', visits: share(0.26) },
    { language: 'de', visits: share(0.08) },
  ],
});

const sorted = (rows: Row[]) => [...rows].sort((a, b) => a.order - b.order || a.id - b.id);

/** Responde como lo haría el backend. */
export function answer(method: string, path: string, body: Record<string, unknown>): unknown {
  const [resource, key, action] = path.split('/');

  if (resource === 'auth') {
    return key === 'login'
      ? { user: { id: 1, email: 'demo', name: 'Demo' }, accessToken: 'demo', refreshToken: 'demo' }
      : { accessToken: 'demo' };
  }
  if (resource === 'analytics')
    return key === 'stats' ? stats() : key === 'github' ? undefined : null;
  if (resource === 'profile') {
    if (method === 'PUT') profile = { ...profile, ...body };
    return profile;
  }
  if (resource === 'contact') {
    if (method === 'GET') return messages;
    if (method === 'POST') {
      const message = { ...body, id: nextId++, isRead: false, createdAt: new Date().toISOString() };
      messages = [message as ContactMessage, ...messages];
      return null;
    }
    if (method === 'DELETE') {
      messages = messages.filter(({ id }) => id !== Number(key));
      return null;
    }
    messages = messages.map((item) =>
      item.id === Number(key) && action === 'read'
        ? { ...item, isRead: Boolean(body['isRead']) }
        : item,
    );
    return messages.find(({ id }) => id === Number(key));
  }

  const rows = tables[resource];
  if (!rows) return undefined;
  if (method === 'GET') {
    const all = sorted(rows);
    return resource === 'projects' && key !== 'all' ? all.filter((row) => row['published']) : all;
  }
  if (method === 'POST') {
    const row = { order: 0, ...body, id: nextId++ } as Row;
    tables[resource] = [...rows, row];
    return row;
  }
  if (method === 'DELETE') {
    tables[resource] = rows.filter(({ id }) => id !== Number(key));
    return null;
  }
  if (key === 'order') {
    const ids = body['ids'] as number[];
    tables[resource] = rows.map((row) => ({ ...row, order: ids.indexOf(row.id) + 1 }));
    return sorted(tables[resource]);
  }
  tables[resource] = rows.map((row) => (row.id === Number(key) ? { ...row, ...body } : row));
  return tables[resource].find(({ id }) => id === Number(key));
}
