// Comprueba que la versión es la misma en package.json, en nieve.js (cabecera y VERSION) y en el CHANGELOG.
// Con un argumento (la etiqueta, p. ej. v1.1.0) comprueba también que coincide. Lo usa la publicación de versiones.
import { readFileSync } from 'node:fs';

const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const js = readFileSync('nieve.js', 'utf8');
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const errores = [];

if (!/^\d+\.\d+\.\d+$/.test(version)) errores.push(`package.json: «${version}» no es una versión semántica (X.Y.Z)`);
if (!js.includes(`nieve-web v${version} `)) errores.push(`nieve.js: la cabecera no dice v${version}`);
if (!js.includes(`var VERSION = '${version}';`)) errores.push(`nieve.js: VERSION no es '${version}'`);
const primera = changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1];
if (primera !== version) errores.push(`CHANGELOG.md: la última versión es ${primera ?? '(ninguna)'}, no ${version}`);
const etiqueta = process.argv[2];
if (etiqueta && etiqueta !== `v${version}`) errores.push(`La etiqueta ${etiqueta} no coincide con v${version}`);

if (errores.length) {
  console.error(errores.join('\n'));
  process.exit(1);
}
console.log(`Versión ${version} correcta en todos los archivos.`);
