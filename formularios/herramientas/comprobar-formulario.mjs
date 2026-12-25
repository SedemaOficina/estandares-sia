#!/usr/bin/env node
/* =========================================================
   comprobar-formulario.mjs · Comprueba el formulario de un proyecto

   npm run verificar comprueba las páginas del paquete; esta orden comprueba
   la página de un proyecto que copió el estándar, con las mismas medidas:
     1. consola sin errores ni avisos, ninguna petición fallida (404) y
        ninguna a otro servidor (salvo las que se permitan: el mapa base);
     2. sin desplazamiento horizontal a 320, 390, 768 y 1280 px;
     3. axe-core sin violaciones (WCAG 2.2 AA y buenas prácticas) en teléfono
        y en escritorio;
     4. objetivos táctiles de 44 px (FRM-62);
     5. sin guiones, estilos ni manejadores escritos en la página (política
        de seguridad estricta);
     6. enviar vacío muestra el resumen de errores y le pasa el foco;
     7. los catálogos que carga la página: filas completas y código postal
        de 5 dígitos; si es de ejemplo (es_ficticio), se dice;
     8. auditar-campos.mjs sobre el mismo archivo;
     9. el orden que se ve es el del código (el del teclado y el lector de
        pantalla) a los cuatro anchos: dónde va cada campo lo decide quien
        arma (FRM-13), pero ningún campo ni bloque de campos se reordena con
        CSS y nada lleva tabindex positivo;
    10. lo que esconde una respuesta no va al envío ni al borrador (FRM-07):
        se prueba cada respuesta de la que depende una pregunta, con datos
        escritos en lo que queda escondido.

   Necesita lo que instala npm install en esta carpeta (Playwright y axe).
   Uso: node herramientas/comprobar-formulario.mjs <pagina.html | http://…> [--raiz carpeta]
            [--permitir servidor.de.teselas,otro] [--capturas carpeta]
     --raiz       carpeta que se sirve (por omisión, la de la página); úsala si la
                  página pide archivos de una carpeta de arriba (../formkit/…)
     --permitir   servidores externos admitidos (sólo el nombre: tile.ejemplo.mx)
     --capturas   guarda una captura de cada ancho
     --apps-script la página se sirve con HtmlService de Google Apps Script, que no
                  tiene archivos estáticos: los <script> y <style> van dentro del
                  HTML por diseño de la plataforma. Esos dos no fallan (quedan como
                  aviso); style= y manejadores en línea (onclick=) siguen fallando.
   Sale con 1 si algo falla.
   ========================================================= */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abreNavegador, objetivosPequenos } from '../pruebas/ayudas.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const destino = args.find((a, i) => !a.startsWith('--') && !['--raiz', '--permitir', '--capturas'].includes(args[i - 1]));
if (!destino) { console.error('Uso: node herramientas/comprobar-formulario.mjs <pagina.html | http://…> [--raiz carpeta] [--permitir servidor,…] [--capturas carpeta] [--apps-script]'); process.exit(2); }
const appsScript = args.includes('--apps-script');
const permitidos = new Set((opcion('--permitir') || '').split(',').map((s) => s.trim()).filter(Boolean));
const capturas = opcion('--capturas') ? resolve(opcion('--capturas')) : null;
if (capturas) mkdirSync(capturas, { recursive: true });

const fallas = [];
const avisos = [];
const bien = (t) => console.log(`✓ ${t}`);
const mal = (t) => { fallas.push(t); console.log(`✗ ${t}`); };

/* La página: una dirección, o un archivo que se sirve por HTTP desde su carpeta (o --raiz). */
let url = destino;
let servidor = null;
const esArchivo = !/^https?:\/\//.test(destino);
if (esArchivo) {
  const pagina = resolve(destino);
  if (!existsSync(pagina)) { console.error(`No existe ${pagina}`); process.exit(2); }
  const base = resolve(opcion('--raiz') || dirname(pagina));
  if (!pagina.startsWith(base + sep)) { console.error(`La página no está dentro de --raiz (${base})`); process.exit(2); }
  const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pfb': 'application/octet-stream', '.txt': 'text/plain; charset=utf-8' };
  servidor = createServer((pet, res) => {
    let ruta;
    try { ruta = decodeURIComponent(new URL(pet.url, 'http://x').pathname); } catch { res.writeHead(400); res.end(); return; }
    let archivo = normalize(join(base, ruta));
    if (archivo !== base && !archivo.startsWith(base + sep)) { res.writeHead(403); res.end(); return; }
    try { if (statSync(archivo).isDirectory()) archivo = join(archivo, 'index.html'); res.writeHead(200, { 'Content-Type': TIPOS[extname(archivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(readFileSync(archivo)); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  url = `http://127.0.0.1:${servidor.address().port}/${relative(base, pagina).split(sep).join('/')}`;
}
const anfitrion = new URL(url).host;
console.log(`Comprobando ${destino}${esArchivo ? ` (servida en ${url})` : ''}\n`);

const navegador = await abreNavegador();
const consola = new Set();
const fallidas = new Set();
const externas = new Set();
async function abre(ancho, alto = 900, movil = ancho < 760) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, locale: 'es-MX', hasTouch: movil, isMobile: movil });
  const p = await contexto.newPage();
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) consola.add(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => consola.add(`error en la página: ${e.message}`));
  p.on('requestfailed', (r) => fallidas.add(`${r.url()} (${r.failure()?.errorText})`));
  p.on('response', (r) => { if (r.status() >= 400) fallidas.add(`${r.status()} ${r.url()}`); });
  p.on('request', (r) => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && u.host !== anfitrion && !permitidos.has(u.hostname)) externas.add(r.url()); });
  await p.goto(url);
  await p.waitForFunction(() => window.FormKit && document.querySelector('form'), null, { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(300);
  return p;
}

/* 9 · Entre hermanos que tienen campos, el que va después en el código no se ve arriba ni a la izquierda
   del anterior (eso hacen order, row-reverse o una colocación en la rejilla); y ningún tabindex positivo.
   Sólo campos y bloques de campos: la barra de acciones del estándar pone a propósito el botón principal
   arriba en teléfono (FRM-34). */
const desordenes = (p) => p.evaluate(() => {
  const ES = '[data-campo], fieldset';
  const nombre = (e) => { const c = e.matches(ES) ? e : e.querySelector(ES); return c ? `«${(c.dataset.campo || c.querySelector('legend')?.textContent || c.id || c.tagName).trim().slice(0, 40)}»` : `<${e.tagName.toLowerCase()}>`; };
  const fuera = [];
  for (const e of document.querySelectorAll('[tabindex]')) if (Number(e.getAttribute('tabindex')) > 0) fuera.push(`tabindex="${e.getAttribute('tabindex')}" en ${nombre(e.closest(ES) || e)}`);
  for (const padre of document.body.querySelectorAll('*')) {
    const hijos = [...padre.children].filter((h) => (h.matches(ES) || h.querySelector(ES)) && h.getClientRects().length);
    for (let i = 1; i < hijos.length; i++) {
      const a = hijos[i - 1].getBoundingClientRect(), b = hijos[i].getBoundingClientRect();
      const arriba = b.bottom <= a.top + 1;
      const izquierda = Math.abs(b.top - a.top) <= 2 && b.right <= a.left + 1;
      if (arriba || izquierda) fuera.push(`${nombre(hijos[i])} se ve ${arriba ? 'arriba' : 'a la izquierda'} de ${nombre(hijos[i - 1])}, que va antes en el código`);
    }
  }
  return fuera;
});

try {
  /* 1, 2, 4 y 9 · Anchos, objetivos, orden y lo que pasa en la consola y en la red. */
  const desbordes = [];
  const pequenos = new Set();
  const orden = new Map();
  for (const ancho of [320, 390, 768, 1280]) {
    const p = await abre(ancho);
    if (!(await p.evaluate(() => !!window.FormKit))) mal(`a ${ancho} px no cargó el estándar (FormKit no existe): revisa las rutas de los <script>`);
    const d = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (d > 0) desbordes.push(`${ancho} px (${d} px de más)`);
    for (const o of await objetivosPequenos(p)) pequenos.add(o);
    for (const o of await desordenes(p)) orden.set(o, [...(orden.get(o) || []), ancho]);
    if (capturas) await p.screenshot({ path: join(capturas, `${basename(destino).replace(/\.html?$/, '')}-${ancho}.png`), fullPage: true });
    await p.context().close();
  }
  if (desbordes.length) mal(`la página se desborda a lo ancho en ${desbordes.join(', ')}`); else bien('sin desplazamiento horizontal a 320, 390, 768 y 1280 px');
  if (pequenos.size) mal(`objetivos de menos de 44 px (FRM-62): ${[...pequenos].slice(0, 10).join('; ')}${pequenos.size > 10 ? ' …' : ''}`); else bien('todo lo que se toca mide 44 px o más');
  const ordenes = [...orden].map(([o, anchos]) => `${o} (${anchos.join(', ')} px)`);
  if (ordenes.length) mal(`el orden que se ve no es el del teclado ni el del lector de pantalla (FRM-13): ${ordenes.slice(0, 6).join('; ')}${ordenes.length > 6 ? ' …' : ''}. Acomoda con el orden del código, sin order, -reverse ni tabindex positivo`);
  else bien('el orden que se ve es el del código (el del teclado y el lector de pantalla) a los cuatro anchos');

  /* 3 · axe-core en teléfono y en escritorio. */
  const AXE = readFileSync(resolve(RAIZ, 'vendor/axe-core/axe.min.js'), 'utf8');
  for (const ancho of [390, 1280]) {
    const p = await abre(ancho);
    await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.map((x) => `${x.id} (${x.nodes.length}): ${x.help}`));
    if (v.length) mal(`axe-core a ${ancho} px: ${v.join('; ')}`); else bien(`axe-core sin violaciones a ${ancho} px`);
    await p.context().close();
  }

  /* 5 · Política de seguridad estricta: nada escrito dentro del HTML. Se lee el archivo tal como
     llega (lo que el código pone después con element.style sí lo admite la política). */
  const fuente = (await (await fetch(url)).text()).replace(/<!--[\s\S]*?-->/g, '');
  const guionesEnLinea = [...fuente.matchAll(/<script\b(?![^>]*\ssrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => `<script> en línea: «${m[1].trim().slice(0, 40)}…»`);
  const estilosEnLinea = [...fuente.matchAll(/<style\b[^>]*>/gi)].map(() => '<style> en la página');
  /* Apps Script (HtmlService) no sirve archivos: guiones y hojas van dentro del HTML por diseño. */
  if (appsScript && (guionesEnLinea.length || estilosEnLinea.length)) avisos.push(`Apps Script: ${guionesEnLinea.length} <script> y ${estilosEnLinea.length} <style> dentro del HTML, admitidos por --apps-script (HtmlService no sirve archivos estáticos)`);
  const enLinea = [
    ...(appsScript ? [] : [...guionesEnLinea, ...estilosEnLinea]),
    ...[...fuente.matchAll(/<([a-z][\w-]*)\b[^>]*\sstyle="/gi)].map((m) => `style= en <${m[1].toLowerCase()}>`),
    ...[...fuente.matchAll(/<([a-z][\w-]*)\b[^>]*\s(on[a-z]+)="/gi)].map((m) => `${m[2]}= en <${m[1].toLowerCase()}>`)
  ];
  if (enLinea.length) mal(`la política de seguridad estricta bloquearía: ${enLinea.slice(0, 6).join('; ')}${enLinea.length > 6 ? ' …' : ''} (pásalo a un archivo .js o .css)`); else bien('sin guiones, estilos ni manejadores escritos en el HTML');
  const p = await abre(390);

  /* 7 · Catálogos que cargó la página. */
  const catalogos = await p.evaluate(() => Object.entries(window.FORMKIT_CATALOGOS || {}).map(([nombre, c]) => {
    const filas = Array.isArray(c) ? c : (c && Array.isArray(c.filas) ? c.filas : []);
    const domicilio = filas.some((f) => f && typeof f === 'object' && 'cp' in f);
    const malas = domicilio ? filas.filter((f) => !f || !String(f.alcaldia || '').trim() || !String(f.colonia || '').trim() || !/^\d{5}$/.test(String(f.cp || ''))).length : 0;
    return { nombre, filas: filas.length, domicilio, malas, ficticio: !!(c && c.es_ficticio) };
  }));
  for (const c of catalogos) {
    if (!c.filas) mal(`el catálogo «${c.nombre}» está vacío`);
    else if (c.malas) mal(`el catálogo «${c.nombre}» tiene ${c.malas} fila(s) incompletas o con un código postal que no es de 5 dígitos`);
    else bien(`catálogo «${c.nombre}»: ${c.filas} filas${c.domicilio ? ' completas, códigos postales de 5 dígitos' : ''}`);
    if (c.ficticio) avisos.push(`el catálogo «${c.nombre}» es de ejemplo (es_ficticio: true): antes de publicar, cámbialo por el oficial`);
  }
  const usados = await p.evaluate(() => [...document.querySelectorAll('[data-catalogo]')].map((e) => e.dataset.catalogo));
  for (const n of new Set(usados)) if (!catalogos.some((c) => c.nombre === n)) mal(`la página usa el catálogo «${n}» y no se cargó: falta su archivo o su <script>`);

  /* 6 · Enviar vacío: resumen de errores con el foco. */
  const boton = p.locator('[data-accion="enviar"], [data-accion="siguiente"]').filter({ visible: true }).first();
  if (await boton.count()) {
    await boton.click();
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const s = [...document.querySelectorAll('.resumen-errores')].find((x) => !x.hidden && x.offsetParent !== null); return { resumen: !!s, foco: !!(s && (s === document.activeElement || s.contains(document.activeElement))), obligatorios: document.querySelectorAll('[data-requerido], [required]').length }; });
    if (!r.obligatorios) bien('enviar vacío: el formulario no tiene respuestas obligatorias');
    else if (r.resumen && r.foco) bien('enviar vacío muestra el resumen de errores y le pasa el foco');
    else mal(`enviar vacío: ${r.resumen ? 'el resumen no recibe el foco' : 'no aparece el resumen de errores'}`);
  } else avisos.push('no hay botón [data-accion="enviar"] ni [data-accion="siguiente"] visible: no se probó enviar vacío');
  await p.context().close();

  /* 10 · Lo escondido: por cada respuesta que abre o cierra preguntas, se escribe en todo lo que queda
     escondido y se revisa qué se enviaría y qué guardó el borrador. */
  const q = await abre(1280);
  if (await q.evaluate(() => !!document.querySelector('form [data-si]') && !!(window.FormKit && FormKit.formulario))) {
    /* El borrador empieza con un gesto de la persona: un clic en la orilla del formulario. */
    for (const f of await q.locator('form[data-formkit]').filter({ visible: true }).all()) await f.click({ position: { x: 2, y: 2 } });
    const r = await q.evaluate(async () => {
      const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const fugas = new Set();
      const probados = new Set();
      let sinBorrador = false;
      let estados = 0;
      for (const form of document.querySelectorAll('form[data-formkit]')) {
        const instancia = FormKit.formulario(form);
        if (!instancia || !form.querySelector('[data-si]')) continue;
        const { activo, nombres, envoltura, tipoDe, aplicaCondicionales } = instancia.ctx;
        const de = (n) => [...form.querySelectorAll('input, select, textarea')].filter((c) => c.name === n);
        const revisa = async () => {
          estados++;
          aplicaCondicionales();
          const escondidos = nombres().filter((n) => !activo(n));
          for (const n of escondidos) for (const c of envoltura(n).querySelectorAll('input, select, textarea')) {
            if (c.type === 'checkbox' || c.type === 'radio') c.checked = true;
            else if (c.tagName === 'SELECT') { const o = [...c.options].find((x) => x.value); if (o) c.value = o.value; }
            else if (c.type !== 'file' && c.type !== 'hidden') c.value = { date: '2020-01-15', time: '10:00', number: '1', month: '2020-01' }[c.type] || 'Escondido';
            probados.add(n);
          }
          aplicaCondicionales();
          const siguen = escondidos.filter((n) => !activo(n));
          const { datos, claves = {}, archivos = [] } = instancia.payload();
          for (const n of siguen) if (n in datos || n in claves || archivos.some((a) => a && a.campo === n)) fugas.add(`«${n}» se envía aunque está escondido`);
          if (!form.dataset.borrador) return;
          instancia.ctx.programaBorrador();
          await espera(FormKit.config.borrador.retardoMs + 50);
          const crudo = FormKit.almacen.lee(form.dataset.borrador);
          if (!crudo) { sinBorrador = true; return; }
          const guardado = JSON.parse(crudo).datos || {};
          for (const n of siguen) if (n in guardado) fugas.add(`«${n}» se guarda en el borrador aunque está escondido`);
        };
        await revisa();
        for (const n of new Set([...form.querySelectorAll('[data-si]')].map((e) => e.dataset.si.split('=')[0].trim()))) {
          for (const c of de(n)) {
            if (c.type === 'checkbox' || c.type === 'radio') { c.checked = true; await revisa(); if (c.type === 'checkbox') { c.checked = false; await revisa(); } }
            else if (c.tagName === 'SELECT') for (const o of [...c.options].filter((x) => x.value)) { c.value = o.value; await revisa(); }
          }
        }
      }
      return { fugas: [...fugas], probados: probados.size, estados, sinBorrador };
    });
    if (r.sinBorrador) avisos.push('el formulario declara data-borrador, pero no se guardó ninguno: no se probó que lo escondido quede fuera de él');
    if (r.fugas.length) mal(`lo que esconde una respuesta no debe salir de la página (FRM-07): ${r.fugas.slice(0, 8).join('; ')}`);
    else bien(`lo que esconde una respuesta no se envía ni se guarda en el borrador (${r.probados} campos, ${r.estados} respuestas)`);
  } else bien('ninguna respuesta esconde preguntas');
  await q.context().close();

  /* 1 · Consola y red, de todas las aperturas. */
  if (consola.size) mal(`la consola dice: ${[...consola].slice(0, 8).join(' | ')}`); else bien('consola sin errores ni avisos');
  if (fallidas.size) mal(`peticiones que fallaron: ${[...fallidas].slice(0, 8).join(' | ')}`); else bien('ninguna petición falló');
  if (externas.size) mal(`peticiones a otros servidores (si es el mapa base, permítelo con --permitir): ${[...externas].slice(0, 6).join(' | ')}`); else bien('ninguna petición a otro servidor');
} finally {
  await navegador.close();
  if (servidor) servidor.close();
}

/* 8 · Campos: uso, finalidad, autocompletado, datos sensibles, teclado. */
if (esArchivo) {
  const r = spawnSync(process.execPath, [resolve(RAIZ, 'herramientas/auditar-campos.mjs'), resolve(destino)], { encoding: 'utf8' });
  if (r.status === 0) bien(`auditar-campos: ${(r.stdout.trim().split('\n').at(-1) || '').trim()}`);
  else mal(`auditar-campos:\n${(r.stdout + r.stderr).trim().split('\n').map((l) => `    ${l}`).join('\n')}`);
}

for (const a of avisos) console.log(`! ${a}`);
console.log(`\n${fallas.length ? `FALLA · ${fallas.length} comprobación(es) con problemas` : 'CORRECTO · el formulario pasa lo que la máquina puede comprobar'}`);
console.log('Queda para personas (docs/08): teléfono y lector de pantalla reales, Firefox y Safari, y el recorrido completo hasta el acuse.');
process.exit(fallas.length ? 1 : 0);
