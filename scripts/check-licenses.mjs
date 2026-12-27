// PrimeNG dejó de ser MIT en la versión 22. Falla si alguna actualización mete una versión con licencia comercial.
import { readdirSync, readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'));
const problems = [];

const { version } = read('primeng');
if (Number(version.split('.')[0]) > 21 || version.includes('lts'))
  problems.push(`primeng ${version}`);

for (const name of [
  'primeicons',
  ...readdirSync('node_modules/@primeuix').map((dir) => `@primeuix/${dir}`),
]) {
  const { license, version: installed } = read(name);
  if (license !== 'MIT') problems.push(`${name} ${installed}`);
}

if (problems.length) {
  console.error(`Versiones sin licencia MIT: ${problems.join(', ')}`);
  process.exit(1);
}
console.log('PrimeNG y sus paquetes: todos MIT');
