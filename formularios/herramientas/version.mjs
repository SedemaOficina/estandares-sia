#!/usr/bin/env node
/* =========================================================
   version.mjs · La misma versión en todos los archivos que la dicen

   La 1.9.3 salió con «1.9.2» en validaciones.config.js, que es la que
   responde FormKit.version: el sistema que la usa no podía saber cuál
   tenía (P250). La versión de referencia es la de package.json.

   Uso: node herramientas/version.mjs [carpeta]   (lo corre npm run verificar)
   ========================================================= */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(process.argv[2] || resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const lee = (r) => readFileSync(resolve(RAIZ, r), 'utf8');
const halla = (r, re) => (re.exec(lee(r)) || [])[1];

const version = JSON.parse(lee('package.json')).version;
const candado = JSON.parse(lee('package-lock.json'));
const DICEN = [
  ['package-lock.json', candado.version],
  ['package-lock.json (paquete raíz)', candado.packages[''].version],
  ['README.md', halla('README.md', /^# .*versión (\d+\.\d+\.\d+)/m)],
  ['CHANGELOG.md (la primera entrada)', halla('CHANGELOG.md', /^## (\d+\.\d+\.\d+)/m)],
  ['codigo/manifiesto.json', JSON.parse(lee('codigo/manifiesto.json')).version],
  ['codigo/css/tokens.css', halla('codigo/css/tokens.css', /· v(\d+\.\d+\.\d+)/)],
  ['codigo/js/formkit.core.js', halla('codigo/js/formkit.core.js', /· v(\d+\.\d+\.\d+)/)],
  ['codigo/js/validaciones.config.js', halla('codigo/js/validaciones.config.js', /^\s*version: '(\d+\.\d+\.\d+)'/m)]
];
const fallas = DICEN.filter(([, v]) => v !== version);
for (const [donde, v] of fallas) console.log(`✗ ${donde}: dice ${v || 'nada'} y package.json, ${version}`);
console.log(fallas.length ? `FALLA · ${fallas.length} archivo(s) con otra versión` : `CORRECTO · ${version} en los ${DICEN.length + 1} lugares que la dicen`);
process.exitCode = fallas.length ? 1 : 0;
