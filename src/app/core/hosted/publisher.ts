import { computed, Injectable, signal } from '@angular/core';
import { CvContent, currentContent, loadContent } from '../demo/memory-api';

const STASH = 'lcv-unpublished';

interface Capabilities {
  user: { isOwner(): Promise<boolean> };
  artifact: { publish(html: string): Promise<unknown> };
  downloads: { save(file: { filename: string; data: Blob }): Promise<unknown> };
}
interface Claude {
  use<K extends keyof Capabilities>(name: K): Promise<Capabilities[K] | null>;
}

const element = (id: string) => document.getElementById(id)?.textContent ?? '';
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
const json = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

const stash = {
  read(): string | null {
    try {
      return sessionStorage.getItem(STASH);
    } catch {
      return null;
    }
  },
  write(value: string | null): void {
    try {
      if (value === null) sessionStorage.removeItem(STASH);
      else sessionStorage.setItem(STASH, value);
    } catch {
      // Sin almacenamiento, los cambios sin publicar se pierden al recargar
    }
  },
};

/**
 * Versión alojada en Claude: el contenido vive dentro de la propia página y publicar crea una versión nueva.
 * Quién puede hacerlo lo decide el servidor: a cualquier otra persona le rechaza la publicación.
 */
@Injectable({ providedIn: 'root' })
export class Publisher {
  readonly isOwner = signal(false);
  readonly canDownload = signal(false);
  readonly publishing = signal(false);
  readonly error = signal('');
  readonly pending = computed(() => this.current() !== this.published);

  /** Se resuelve cuando se sabe quién está mirando la página. */
  readonly checked: Promise<boolean>;

  private readonly published = JSON.stringify(JSON.parse(element('cv-content')));
  private readonly current = signal(this.published);
  private readonly claude = (window as { claude?: Claude }).claude;

  constructor() {
    loadContent(JSON.parse(this.published));
    this.checked = this.identify();
    this.claude
      ?.use('downloads')
      .then((downloads) => this.canDownload.set(downloads !== null))
      .catch(() => undefined);
  }

  /** Tras cada cambio en el panel */
  changed(): void {
    this.current.set(JSON.stringify(currentContent()));
    stash.write(this.pending() ? this.current() : null);
  }

  discard(): void {
    loadContent(JSON.parse(this.published));
    this.current.set(this.published);
    stash.write(null);
    this.error.set('');
  }

  /** Falso si no se ha podido guardar; si la persona lo cancela, no es un error */
  async download(filename: string, data: Blob): Promise<boolean> {
    try {
      const downloads = await this.claude?.use('downloads');
      await downloads?.save({ filename, data });
      return Boolean(downloads);
    } catch (error) {
      return (error as { code?: string }).code === 'declined';
    }
  }

  async publish(): Promise<void> {
    if (this.publishing()) return;
    this.publishing.set(true);
    this.error.set('');
    try {
      const artifact = await this.claude?.use('artifact');
      if (!artifact) throw { code: 'not_granted' };
      // Al terminar, la página se recarga sola con la versión nueva
      await artifact.publish(this.document(currentContent()));
      stash.write(null);
    } catch (error) {
      const { code } = error as { code?: string };
      this.error.set(
        code === 'conflict'
          ? 'Alguien ha publicado otra versión mientras editabas. La página se recargará y podrás publicar de nuevo.'
          : code === 'rate_limited'
            ? 'Has publicado muchas veces seguidas. Espera un minuto y prueba otra vez.'
            : 'No se ha podido publicar. Tus cambios siguen aquí: abre la página desde tu cuenta de Claude y prueba otra vez.',
      );
    }
    this.publishing.set(false);
  }

  private async identify(): Promise<boolean> {
    const user = await this.claude?.use('user').catch(() => null);
    const owner = (await user?.isOwner().catch(() => false)) ?? false;
    this.isOwner.set(owner);
    if (!owner) return false;
    const saved = stash.read();
    if (saved && saved !== this.published) {
      loadContent(JSON.parse(saved));
      this.current.set(saved);
    }
    return true;
  }

  /** La página completa con el contenido nuevo. Misma forma que en scripts/build-hosted.mjs */
  private document(content: CvContent): string {
    const search =
      document.querySelector<HTMLMetaElement>('meta[name="claude:search"]')?.content ?? '';
    const icon =
      document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.getAttribute('href') ?? '';
    const name = (content.profile as { fullName: string }).fullName;
    return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${escapeHtml(name)}</title>
<meta name="claude:search" content="${escapeHtml(search)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="${escapeHtml(icon)}">
<style id="cv-style">${element('cv-style')}</style>
</head>
<body>
<app-root></app-root>
<script type="application/json" id="cv-images">${element('cv-images').replace(/</g, '\\u003c')}</script>
<script type="application/json" id="cv-content">${json(content)}</script>
<script id="cv-app">${element('cv-app')}</script>
</body>
</html>
`;
  }
}
