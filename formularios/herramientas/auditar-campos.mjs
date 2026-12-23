#!/usr/bin/env node
/* =========================================================
   auditar-campos.mjs · Minimización y autocompletado, campo por campo

   Recorre el HTML de las plantillas, los ejemplos y las muestras de la guía
   y exige, por cada [data-campo]:
     D1 · data-uso: para qué se pide (sin uso declarado, el dato no se pide).
     D2 · si es dato personal (data-finalidad), su control declara autocomplete
          (el valor que corresponde para quien llena; «off» para terceros) y,
          si es «off», un comentario HTML en el mismo bloque dice el motivo.
     D3 · si es dato personal de identidad o contacto (formato nombre, correo,
          telefono, curp, rfc, cp o autocomplete de identidad) y no está en
          borrador excluido, debe llevar data-sensible, salvo que un comentario
          lo justifique (texto «no sensible:»).
     D4 · el control principal lleva inputmode cuando el formato lo define
          (numeric, tel, email, decimal) o el type ya lo aporta.
     D5 · el icono de ayuda («?», .tooltip-texto) no repite la ayuda visible
          del mismo campo: si la ayuda visible basta, no lleva icono.
     D6 · dos campos seguidos no repiten la misma ayuda: si vale para toda
          la sección, va una vez como ayuda de bloque (.ayuda-bloque).
     D7 · una casilla de consentimiento (aviso de privacidad, «acepto») o de
          «No soy un programa automático» lleva data-sin-borrador: se contesta
          en cada visita y no vuelve marcada desde el borrador.
     D8 · (por página, no por campo) ninguna clase con nombre de módulo del
          estándar («acordeon», «acordeon-titulo», «combo-…») que no exista en
          sus hojas: la pieza se vería como texto suelto y ni axe ni el
          navegador lo dicen (P223, SIGO: «acordeon» en lugar de «plegable»).
   Uso: node herramientas/auditar-campos.mjs [archivo.html …]
        (sin argumentos revisa codigo/plantillas, guia-visual/ejemplos y guia-visual/index.html)
   Sale con 1 si hay hallazgos. No modifica nada.
   ========================================================= */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES_CON_TECLADO = { email: 'email', tel: 'tel', number: 'numeric', date: '', time: '', url: 'url', search: '' };
const INPUTMODE_POR_FORMATO = { cp: 'numeric', telefono: 'tel', correo: 'email', numero: 'decimal', coordenadas: 'decimal', fecha: '', 'fecha-dma': 'numeric', hora: '' };
const IDENTIDAD = /^(nombre|correo|telefono|curp|rfc)$/;
const AUTOCOMPLETE_IDENTIDAD = /^(name|given-name|family-name|additional-name|email|tel|tel-national|street-address|address-line\d|postal-code|bday|sex|username)$/;

const argumentos = process.argv.slice(2);
const archivos = argumentos.length ? argumentos.map((a) => resolve(a)) : [
  ...readdirSync(resolve(RAIZ, 'codigo/plantillas')).filter((f) => f.endsWith('.html')).map((f) => resolve(RAIZ, 'codigo/plantillas', f)),
  ...readdirSync(resolve(RAIZ, 'guia-visual/ejemplos')).filter((f) => f.endsWith('.html')).map((f) => resolve(RAIZ, 'guia-visual/ejemplos', f)),
  resolve(RAIZ, 'guia-visual/index.html')
].filter(existsSync);

/* D8: clases que definen las hojas del estándar y nombres de sus módulos. */
const MODULOS = JSON.parse(readFileSync(resolve(RAIZ, 'codigo/manifiesto.json'), 'utf8')).modulos.map((m) => m.nombre);
const clasesDe = (css) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]));
/* Cuentan las clases de las reglas, las del contrato HTML escrito en los comentarios de cada hoja y las que
   ponen o buscan los scripts del estándar (marcas sin estilo propio, como «escala» o «estado-terminado»). */
const clasesDeAtributo = (t) => [...t.matchAll(/class=\\?["']([^"'\\]*)/g)].flatMap((x) => x[1].split(/\s+/)).filter(Boolean);
const clasesDeScript = (t) => [...clasesDeAtributo(t), ...[...t.matchAll(/classList\.(?:add|remove|toggle|contains)\(([^)]*)\)/g)].flatMap((x) => [...x[1].matchAll(/'([\w-]+)'/g)].map((y) => y[1])),
  ...[...t.matchAll(/['"`][^'"`]*\.([a-z][\w-]*)[^'"`]*['"`]/g)].map((x) => x[1]), ...[...t.matchAll(/className\s*=\s*['"`]([^'"`]*)/g)].flatMap((x) => x[1].split(/\s+/))];
const carpetasEstandar = [resolve(RAIZ, 'codigo/css'), resolve(RAIZ, 'codigo/js'), ...readdirSync(resolve(RAIZ, 'codigo/modulos')).map((d) => resolve(RAIZ, 'codigo/modulos', d))].filter(existsSync);
const CLASES_ESTANDAR = new Set(carpetasEstandar.flatMap((d) => readdirSync(d).map((f) => resolve(d, f))).flatMap((f) => {
  const t = readFileSync(f, 'utf8');
  if (f.endsWith('.css')) return [...clasesDe(t), ...clasesDeAtributo(t)];
  if (f.endsWith('.js')) return clasesDeScript(t);
  return [];
}));
const esDeModulo = (c) => MODULOS.some((m) => c === m || c.startsWith(m + '-'));

const atributos = (tag) => { const a = {}; for (const m of tag.matchAll(/\s([a-zA-Z][\w-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) a[m[1]] = m[2] ?? m[3] ?? m[4] ?? ''; return a; };
const hallazgos = [];
let campos = 0;

/* Texto comparable: sin etiquetas, acentos, signos ni mayúsculas. */
const plano = (t) => t.replace(/<[^>]+>/g, ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();
const textoDe = (bloque, re) => { const m = bloque.match(re); return m ? plano(m[1]) : ''; };
const AYUDA = /<p class="ayuda"[^>]*>([\s\S]*?)<\/p>/;
const TOOLTIP = /<span class="tooltip-texto"[^>]*>([\s\S]*?)<\/span>/;
/* Dos textos dicen lo mismo si uno contiene al otro o si comparten la mayoría de sus palabras con contenido. */
function repite(a, b) {
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const pal = (t) => new Set(t.split(' ').filter((w) => w.length > 3));
  const A = pal(a), B = pal(b);
  const comunes = [...A].filter((w) => B.has(w)).length;
  return comunes / Math.min(A.size, B.size || 1) >= 0.6 && Math.min(A.size, B.size) >= 3;
}

for (const ruta of archivos) {
  const html = readFileSync(ruta, 'utf8');
  const rel = relative(RAIZ, ruta);
  const re = /<(\w+)([^>]*\sdata-campo="([^"]+)"[^>]*)>/g;
  /* D8: lo que define la propia página (sus <style> y sus hojas enlazadas que existan) también cuenta. */
  const propias = new Set([
    ...[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].flatMap((x) => [...clasesDe(x[1])]),
    ...[...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map((x) => atributos(x[0]).href).filter((h) => h && !/^[a-z]+:/i.test(h))
      .map((h) => resolve(dirname(ruta), h.split(/[?#]/)[0])).filter(existsSync).flatMap((f) => [...clasesDe(readFileSync(f, 'utf8'))])
  ]);
  const vistas = new Set();
  for (const x of html.matchAll(/\sclass="([^"]*)"/g)) for (const c of x[1].split(/\s+/)) {
    if (!c || vistas.has(c) || !esDeModulo(c) || CLASES_ESTANDAR.has(c) || propias.has(c)) continue;
    vistas.add(c);
    hallazgos.push(`D8 ${rel}:${html.slice(0, x.index).split('\n').length}: la clase «${c}» parece de un módulo del estándar pero ninguna hoja la define; revisa el nombre en el contrato HTML del módulo`);
  }
  const posiciones = [];
  let m;
  while ((m = re.exec(html))) posiciones.push({ attrs: atributos(m[2]), nombre: m[3], inicio: m.index, fin: m.index + m[0].length, linea: html.slice(0, m.index).split('\n').length });
  posiciones.forEach((p, i) => {
    campos++;
    const hasta = posiciones[i + 1] ? posiciones[i + 1].inicio : html.length;
    const bloque = html.slice(p.fin, hasta);
    const d = p.attrs;
    const falla = (regla, texto) => hallazgos.push(`${regla} ${rel}:${p.linea} «${p.nombre}»: ${texto}`);
    if (d['data-uso'] === undefined || !d['data-uso'].trim()) falla('D1', 'no declara data-uso (para qué se pide el dato)');
    const controles = [...bloque.matchAll(/<(input|select|textarea)([^>]*)>/g)].map((c) => ({ tag: c[1], a: atributos(c[2]) })).filter((c) => c.a.type !== 'hidden');
    const principal = controles[0];
    const personal = d['data-finalidad'] !== undefined;
    if (personal && principal) {
      const ac = principal.a.autocomplete;
      if (ac === undefined) falla('D2', 'dato personal sin autocomplete en su control (el que corresponda, u «off» con motivo)');
      else if (ac === 'off' && !/<!--[^>]*(tercer|autocomplete off|sin autocompletar|motivo)[^>]*-->/i.test(bloque) && !/<!--[^>]*(tercer|autocomplete off|motivo)[^>]*-->/i.test(html.slice(Math.max(0, p.inicio - 300), p.inicio))) falla('D2', 'autocomplete="off" en un dato personal sin comentario que diga el motivo (p. ej. datos de terceros)');
    }
    const esIdentidad = IDENTIDAD.test(d['data-formato'] || '') || (principal && AUTOCOMPLETE_IDENTIDAD.test(principal.a.autocomplete || ''));
    if (personal && esIdentidad && d['data-sensible'] === undefined && !/<!--[^>]*no sensible:[^>]*-->/i.test(bloque) && !/<!--[^>]*no sensible:[^>]*-->/i.test(html.slice(Math.max(0, p.inicio - 300), p.inicio))) falla('D3', 'dato personal de identidad o contacto sin data-sensible (quedaría en el borrador local); si es deliberado, comentario «no sensible: motivo»');
    /* Un dato de identidad es personal aunque el campo no lo declare: sin data-finalidad no entra en el inventario del aviso de privacidad. */
    if (!personal && esIdentidad && !/<!--[^>]*no personal:[^>]*-->/i.test(bloque) && !/<!--[^>]*no personal:[^>]*-->/i.test(html.slice(Math.max(0, p.inicio - 300), p.inicio))) falla('D3', 'dato de identidad o contacto sin data-finalidad: no entraría en el inventario del aviso de privacidad; si no es de una persona, comentario «no personal: motivo»');
    if ((d['data-formato'] === 'contrasena' || (principal && principal.a.type === 'password')) && d['data-sensible'] === undefined) falla('D3', 'contraseña sin data-sensible: el núcleo la deja fuera del borrador, pero el HTML debe declararlo');
    const esperado = INPUTMODE_POR_FORMATO[d['data-formato']];
    if (principal && principal.tag === 'input' && esperado && principal.a.inputmode === undefined && TYPES_CON_TECLADO[principal.a.type] !== esperado && !principal.a.readonly) falla('D4', `formato ${d['data-formato']} sin inputmode="${esperado}" (teclado adecuado en el teléfono)`);
    p.ayuda = textoDe(bloque, AYUDA);
    if (repite(p.ayuda, textoDe(bloque, TOOLTIP))) falla('D5', 'el icono de ayuda («?») repite la ayuda visible; si la ayuda visible basta, quita el icono');
    /* Consentimiento y comprobación de persona: se contestan en cada visita, no vuelven del borrador. */
    /* Se lee sólo la etiqueta de la casilla (.casilla): el bloque del último campo llega hasta el final del archivo. */
    const casilla = (bloque.match(/<label[^>]*class="casilla"[^>]*>[\s\S]*?<\/label>/) || [''])[0];
    if (/type="checkbox"/.test(casilla) && /aviso de privacidad|acepto|consiento|autorizo|no soy un programa/i.test(casilla.replace(/<[^>]+>/g, ' ')) && d['data-sin-borrador'] === undefined) falla('D7', 'casilla de consentimiento o de «No soy un programa automático» sin data-sin-borrador: volvería marcada desde el borrador');
    const previo = posiciones[i - 1];
    if (previo && p.ayuda && previo.ayuda === p.ayuda) falla('D6', `repite la ayuda de «${previo.nombre}»; si vale para toda la sección, ponla una vez como ayuda de bloque (.ayuda-bloque)`);
  });
}

if (hallazgos.length) { console.error(hallazgos.join('\n')); console.error(`\nFALLA · ${hallazgos.length} hallazgo(s) en ${campos} campos de ${archivos.length} archivo(s)`); process.exit(1); }
console.log(`CORRECTO · ${campos} campos en ${archivos.length} archivo(s): todos declaran uso; los personales, autocompletado y sensibilidad; los formatos, su teclado; ninguna ayuda se repite; los consentimientos no vuelven del borrador; ninguna clase de módulo mal escrita`);
