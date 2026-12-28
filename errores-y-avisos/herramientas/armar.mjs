#!/usr/bin/env node
/* Arma 404.html y mantenimiento.html: cada una en un solo archivo, sin pedir nada más, para que abran con el sistema apagado.
   Toma el nombre, el trato, el logotipo, la imagen y el soporte de avisos.config.js, y los colores de tokens.css.
   Uso: node errores-y-avisos/herramientas/armar.mjs <avisos.config.js> [carpeta de salida]   (con --comprobar solo revisa) */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const AQUI = dirname(fileURLToPath(import.meta.url)), FIJAS = resolve(AQUI, '../fijas'), TOKENS = resolve(AQUI, '../../formularios/codigo/css/tokens.css');
const lee = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const html = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pon = (t, d) => t.replace(/\{\{([\w-]+)\}\}/g, (_, k) => { if (d[k] === undefined) throw new Error(`falta el dato «${k}»`); return d[k]; });
const TIPOS = { '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

export function arma(rutaConfig) {
  const base = dirname(resolve(rutaConfig)), window = {};
  runInNewContext(lee(rutaConfig), { window });
  const c = window.AVISOS_CONFIG || {}, usted = c.trato === 'usted', s = c.soporte || {};
  if (!c.nombre || !c.clave || !c.logo || !c.logo.src) throw new Error('a la configuración le falta «nombre», «clave» o «logo»');
  if (!/^[a-z0-9-]+$/.test(c.clave)) throw new Error('«clave» va en minúsculas, sin espacios');
  if (!/^\/(.*\/)?$/.test(c.raiz || '')) throw new Error('falta «raiz»: la carpeta del sistema en el servidor, con diagonal al principio y al final («/huertos/»)');
  const incrusta = (f) => { const r = resolve(base, f), tipo = TIPOS[extname(r)]; if (!tipo) throw new Error(`${f}: usa png, svg, jpg o webp`); return `data:${tipo};base64,${readFileSync(r).toString('base64')}`; };
  const colores = Object.fromEntries([...lee(TOKENS).matchAll(/--([\w-]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
  const vias = [s.correo && `${usted ? 'Escriba' : 'Escribe'} a <a href="mailto:${html(s.correo)}">${html(s.correo)}</a>.`, s.telefono && `${usted ? 'Llame' : 'Llama'} al <a href="tel:${s.telefono.replace(/[^\d+]/g, '')}">${html(s.telefono)}</a>.`,
    s.lugar && `${usted ? 'Acuda' : 'Acude'} a ${html(s.lugar)}.`, s.horario && `${html(s.horario)}.`].filter(Boolean).join(' ');
  const imagen = c.imagen ? incrusta(c.imagen) : '', estilo = pon(lee(join(FIJAS, 'fija.css')), { ...colores, imagen });
  const huella = (t) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`;
  const pagina = (titulo, cuerpo, guion) => pon(lee(join(FIJAS, 'pagina.html')), {
    csp: `default-src 'none'; img-src data:; style-src ${huella(estilo)}; ${guion ? `script-src ${huella(guion)}; ` : ''}base-uri 'none'; form-action 'none'`,
    titulo, nombre: html(c.nombre), estilo, logo: incrusta(c.logo.src), logoAlt: html(c.logo.alt), conImagen: imagen ? ' con-imagen' : '', cuerpo,
    ayudaTitulo: usted ? '¿Sigue el problema?' : '¿Necesitas ayuda?', ayuda: vias, guion: guion ? `<script>${guion}</script>` : '' });
  return {
    '404.html': pagina('No encontramos esta página', `<p>${usted ? 'Revise la dirección o empiece' : 'Revisa la dirección o empieza'} desde el inicio.</p>\n<div class="acciones"><a class="btn" href="${html(c.raiz)}">Ir al inicio</a></div>`, ''),
    'mantenimiento.html': pagina('El sistema está en mantenimiento', `<p>${usted ? 'Regrese' : 'Regresa'} <span data-cuando>más tarde</span>.</p>\n<div class="acciones"><button type="button" class="btn">Intentar de nuevo</button></div>`, pon(lee(join(FIJAS, 'mantenimiento.js')), { clave: c.clave }))
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [config, salida] = process.argv.slice(2).filter((x) => x !== '--comprobar'), revisa = process.argv.includes('--comprobar');
  if (!config) { console.error('Falta la ruta de avisos.config.js.'); process.exit(2); }
  let mal = 0;
  for (const [f, t] of Object.entries(arma(config))) {
    const r = join(salida || dirname(config), f);
    if (!revisa) writeFileSync(r, t); else if (!existsSync(r) || lee(r) !== t) { mal++; console.log(`✗ ${f} no está al día`); }
  }
  console.log(mal ? 'FALLA · vuelve a armarlas' : revisa ? 'CORRECTO · páginas fijas al día' : 'Listas: 404.html y mantenimiento.html'); process.exit(mal ? 1 : 0);
}
