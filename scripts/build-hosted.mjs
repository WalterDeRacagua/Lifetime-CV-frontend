// Une la compilación «hosted» en un único dist/hosted/index.html, con el contenido inicial dentro.
// La forma de la página debe coincidir con Publisher.document(), que la vuelve a escribir al publicar.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const dir = 'dist/hosted-build/browser';
const base64 = (path) => readFileSync(path).toString('base64');
const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

const bundle = async (entry, options = {}) => {
  const { outputFiles } = await build({
    entryPoints: [`${dir}/${entry}`],
    bundle: true,
    minify: true,
    write: false,
    legalComments: 'none',
    // Extras opcionales de jsPDF que no se usan
    external: ['html2canvas', 'dompurify', 'canvg'],
    ...options,
  });
  return outputFiles[0].text;
};

const app = (await bundle('main.js', { format: 'iife' }))
  .replace(/<\/script/gi, '<\\/script')
  .replace(/<!--/g, '<\\!--');
const css = readFileSync(`${dir}/styles.css`, 'utf8')
  // Solo las variantes que se usan: Archivo latino y PrimeIcons en woff2
  .replace(/@font-face\s*\{[^}]*\}/g, (face) => {
    const file = face.match(/media\/([\w-]+\.woff2)/)?.[1];
    if (!file || /archivo-(?!latin-wght)/.test(file)) return '';
    const kept = face.replace(
      /src:[^;}]*(;src:[^;}]*)?/g,
      `src:url(data:font/woff2;base64,${base64(`${dir}/media/${file}`)}) format("woff2")`,
    );
    return kept;
  });

const content = JSON.parse(readFileSync('src/app/core/demo/content.json', 'utf8'));
const images = Object.fromEntries(
  content.projects
    .flatMap(({ imageUrls }) => imageUrls ?? [])
    .filter((path) => !path.startsWith('http'))
    .map((path) => [path, `data:image/jpeg;base64,${base64(`public/${path}`)}`]),
);
const search =
  'Personal CV and portfolio of a software developer, in Spanish, English, French and German. Visitors read experience, education, projects and skills, see a career timeline to scale and a printable CV. The owner edits everything from a built-in panel. Plain black and white design with thin rules and one red accent. Also known as resume site, portfolio, Lifetime CV.';

mkdirSync('dist/hosted', { recursive: true });
writeFileSync(
  'dist/hosted/index.html',
  `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${escapeHtml(content.profile.fullName)}</title>
<meta name="claude:search" content="${escapeHtml(search)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/x-icon;base64,${base64('public/favicon.ico')}">
<style id="cv-style">${css}</style>
</head>
<body>
<app-root></app-root>
<script type="application/json" id="cv-images">${json(images)}</script>
<script type="application/json" id="cv-content">${json(content)}</script>
<script id="cv-app">${app}</script>
</body>
</html>
`,
);
