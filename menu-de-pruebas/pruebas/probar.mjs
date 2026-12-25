#!/usr/bin/env node
/* Prueba del menú de pruebas con el sistema de ejemplo.
   Uso: node menu-de-pruebas/pruebas/probar.mjs   (necesita Playwright y Chromium; si está axe-core en formularios/, también revisa accesibilidad) */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recorre } from './recorrer.mjs';
const requiere = createRequire(import.meta.url);
const { chromium } = requiere('playwright');
await import('../menu-de-pruebas.js');
const { comprobar, esDePrueba } = globalThis.MenuPruebas;
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const AXE = [process.env.AXE, resolve(RAIZ, 'formularios/node_modules/axe-core/axe.min.js')].find((x) => x && existsSync(x));
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const URL_EJ = 'http://t.local/menu-de-pruebas/ejemplo/index.html';

let n = 0; let mal = 0;
const ver = (que, ok, x = '') => { n++; if (!ok) mal++; console.log(`${ok ? '✓' : '✗'} ${que}${ok ? '' : ` · ${x}`}`); };
const nav = await chromium.launch();
async function abre({ ancho = 1280, cambia = (t) => t, espera = true, ...mas } = {}) {
  const contexto = await nav.newContext({ viewport: { width: ancho, height: 800 }, ...mas }); const p = await contexto.newPage(); p.errores = [];
  p.on('pageerror', (e) => p.errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.errores.push(m.text()); });
  await p.route('**/*', (r) => {
    const f = resolve(RAIZ, `.${new URL(r.request().url()).pathname}`);
    if (!f.startsWith(RAIZ) || !existsSync(f)) return r.fulfill({ status: 204, body: '' });
    const texto = /html|js$/.test(extname(f));
    return r.fulfill({ contentType: `${TIPOS[extname(f)] || 'text/plain'}; charset=utf-8`, body: texto ? cambia(readFileSync(f, 'utf8'), f) : readFileSync(f) });
  });
  await p.goto(URL_EJ); if (espera) await p.waitForSelector('[data-accion=menu]'); return p;
}
const est = (p) => p.evaluate(() => MenuPruebas.estado());
const accion = (p, x) => p.locator(`[data-accion=${x}]`);
const dentro = (p) => p.evaluate(() => { const a = document.activeElement; const s = a && a.shadowRoot && a.shadowRoot.activeElement; return s ? s.dataset.accion || s.id || s.className : (a && a.tagName); });
const menu = async (p, ...pasos) => { await accion(p, 'menu').click(); for (const t of pasos) await p.locator('dialog').getByRole('button', { name: t }).click(); };
const listo = (p) => p.waitForTimeout(80);

{ // configuración
  ver('Solo las versiones 0.N son de prueba', esDePrueba('0.3') && esDePrueba('0.12.1') && !esDePrueba('1') && !esDePrueba('1.0.3') && !esDePrueba('10') && !esDePrueba(''));
  const m = comprobar({ personas: [{ clave: 'a', nombre: 'A', papel: 'X' }, { clave: 'a', nombre: 'B', papel: 'X' }], pantallas: [{ clave: 'p', nombre: 'P', persona: 'z', prueba: 'x' }],
    casos: [{ clave: 'c', nombre: 'C', etapa: 'E', persona: 'a', pantalla: 'no', prueba: 'x' }], recorridos: [{ clave: 'r', nombre: 'R', paradas: [{ caso: 'nada' }] }] }).join('\n');
  for (const t of ['«a» se repite', '«z» no existe', '«no» no existe', 'le falta «debe»', '«nada» no existe', 'falta la función que abre']) ver(`La comprobación detecta: ${t}`, m.includes(t), m);
}
{ // fuera de la prueba
  const uno = await abre({ espera: false, cambia: (t, f) => (f.endsWith('index.html') ? t.replace('content="0.3"', 'content="1.0"') : t) }); await listo(uno);
  ver('Con versión 1.0 no hay menú y el sistema funciona', !(await uno.locator('[data-menu-de-pruebas]').count()) && await uno.getByRole('heading', { name: 'Pide herramienta' }).isVisible() && !uno.errores.length, uno.errores.join());
  const sin = await abre({ espera: false, cambia: (t, f) => (f.endsWith('index.html') ? t.replace(/<!-- SOLO PRUEBAS[\s\S]*?config\.js"><\/script>/, '') : t) }); await listo(sin);
  await sin.getByRole('button', { name: 'Pedir herramienta' }).click(); await sin.fill('#huerto', 'X'); await sin.selectOption('#herramienta', 'Pala'); await sin.getByRole('button', { name: 'Enviar solicitud' }).click();
  await sin.getByText('enviada').waitFor();
  ver('Sin los dos archivos de prueba el sistema funciona completo', !sin.errores.length, sin.errores.join());
}
{ // anterior y siguiente
  const p = await abre();
  ver('Abre en la primera pantalla', (await est(p)).pantalla === 'inicio');
  await accion(p, 'siguiente').click(); await listo(p);
  let e = await est(p); ver('«Siguiente» cambia de pantalla y de persona', e.pantalla === 'nueva' && e.persona === 'solicita', JSON.stringify(e));
  ver('El foco se queda en «Siguiente»', await dentro(p) === 'siguiente', await dentro(p));
  ver('El cambio se anuncia', /Nueva solicitud.*Fulana/.test(await p.locator('.solo-lector[role=status]').textContent()));
  await accion(p, 'anterior').click(); await accion(p, 'anterior').click(); await listo(p);
  ver('«Anterior» desde la primera va a la última', (await est(p)).pantalla === 'catalogo');
  await accion(p, 'siguiente').click(); await p.getByRole('button', { name: 'Pedir herramienta' }).click(); await listo(p);
  ver('Si la persona se mueve a algo que no ve quien entró, la barra lo dice', (await p.locator('.donde select').evaluate((s) => s.selectedOptions[0].text)) === 'Otra pantalla');
  await p.locator('.donde select').selectOption({ label: '3/7 · Mis solicitudes' }); await listo(p);
  await p.getByRole('button', { name: 'Pedir herramienta' }).click(); await listo(p);
  ver('Si se mueve a una de sus pantallas, la barra la sigue', (await p.locator('.donde select').inputValue()) === '1');
  await p.reload(); await p.waitForSelector('[data-accion=menu]');
  ver('Al recargar sigue en la misma pantalla', (await est(p)).pantalla === 'nueva' && await p.locator('#huerto').isVisible());
  ver('Sin errores', !p.errores.length, p.errores.join());
}
{ // menú
  const p = await abre(); await accion(p, 'siguiente').click(); await listo(p);
  await menu(p, 'Llenar con datos ficticios'); await listo(p);
  ver('La acción de la pantalla se hace y cierra el menú', (await p.inputValue('#huerto')) === 'Huerto Las Pruebas' && !(await p.locator('dialog').evaluate((d) => d.open)));
  await accion(p, 'siguiente').click(); await accion(p, 'menu').click();
  ver('Lo que no aplica a la pantalla no se ofrece', !(await p.getByText('En esta pantalla').count()) && !(await p.getByText('Saltar las preguntas').count()));
  await p.keyboard.press('Escape'); ver('Escape cierra y regresa el foco al botón', await dentro(p) === 'menu', await dentro(p));
  await menu(p, 'Entrar como otra persona', 'Mengana Prueba'); await listo(p); let e = await est(p);
  ver('Entrar como otra persona abre su primera pantalla', e.persona === 'almacen' && e.pantalla === 'entregas');
  await menu(p, 'Ir a un caso', 'Persona sin solicitudes'); await listo(p);
  ver('Un caso abre con sus datos', await p.getByText('Todavía no tienes solicitudes.').isVisible() && /Dice que no hay/.test(await p.locator('.nota').textContent()));
  await p.getByRole('button', { name: 'Pedir herramienta' }).click(); await listo(p);
  ver('Dentro de un caso, moverse no cambia la parada', /1\/6/.test(await p.locator('.donde select').evaluate((s) => s.selectedOptions[0].text)));
  await menu(p, 'Elegir qué recorrer', 'Todas las pantallas'); await accion(p, 'siguiente').click(); await accion(p, 'siguiente').click(); await listo(p);
  ver('Los datos de un caso no pisan lo capturado', (await p.locator('.renglon').count()) === 4);
  await accion(p, 'menu').click(); await p.getByText('Más opciones de prueba').click(); await p.getByLabel('Falla al guardar').check(); await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Corregir y reenviar' }).click(); await p.getByText('No se pudo guardar').waitFor();
  ver('El envío falla como se pidió y la barra lo recuerda', /Encendido: Falla al guardar/.test(await p.locator('.nota').textContent()));
  await accion(p, 'apagar').click(); ver('«Apagar» vuelve a lo normal', (await est(p)).respuesta === 'normal' && await dentro(p) === 'menu');
  await p.getByRole('button', { name: 'Corregir y reenviar' }).click(); await p.getByText('volvió a revisión').waitFor();
  await accion(p, 'menu').click(); await p.getByText('Más opciones de prueba').click(); await accion(p, 'reiniciar').click();
  ver('Empezar de cero dice qué se borra', await p.getByText('(4 solicitudes)').isVisible());
  await accion(p, 'reiniciar-si').click(); await listo(p); e = await est(p);
  await p.locator('.donde select').selectOption('2'); await listo(p);
  ver('Empezar de cero regresa a la primera pantalla y a los datos de ejemplo', e.pantalla === 'inicio' && await p.getByRole('button', { name: 'Corregir y reenviar' }).isVisible());
  ver('Sin errores', !p.errores.length, p.errores.join());
}
{ // una opción
  const p = await abre(); await accion(p, 'siguiente').click(); await accion(p, 'menu').click(); await p.getByLabel('Saltar las preguntas obligatorias').check(); await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Enviar solicitud' }).click(); await p.getByText('enviada').waitFor(); ver('Saltar las preguntas obligatorias deja enviar', true);
}
{ // muchos casos: buscador
  const p = await abre({ cambia: (t, f) => (f.endsWith('config.js') ? t.replace('casos: [', `casos: [${Array.from({ length: 12 }, (_, i) => `{ clave: 'x${i}', etapa: 'Relleno', nombre: 'Relleno ${i}', persona: 'revisa', pantalla: 'bandeja', prueba: 'x', debe: 'x' },`).join('')}`) : t) });
  await menu(p, 'Ir a un caso'); await p.getByLabel('Buscar un caso').fill('PRESTAMO vencido');
  ver('Con muchos casos se busca sin acentos ni mayúsculas', (await p.locator('dialog .opcion').count()) === 1 && await p.getByText('1 de 18 casos').isVisible());
}
{ // teclado
  const p = await abre(); await p.keyboard.press('Tab'); const orden = [await dentro(p)]; for (let i = 0; i < 3; i++) { await p.keyboard.press('Tab'); orden.push(await dentro(p)); }
  ver('Con teclado: Anterior, lista, Siguiente y Menú', orden[0] === 'anterior' && orden[2] === 'siguiente' && orden[3] === 'menu', orden.join());
  await p.keyboard.press('Enter'); const f = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); f.push(await p.evaluate(() => { const h = document.querySelector('[data-menu-de-pruebas]').shadowRoot; return !document.hasFocus() || document.activeElement === document.body || Boolean(h.activeElement && h.activeElement.closest('dialog')); })); }
  ver('Con el menú abierto el foco no sale a la página', f.every(Boolean));
}
for (const ancho of [320, 375, 768, 1280]) { // tamaños
  const p = await abre({ ancho }); await accion(p, 'siguiente').click(); await p.evaluate(() => scrollTo(0, 400)); await listo(p);
  const m = await p.evaluate(() => { const s = document.querySelector('[data-menu-de-pruebas]').shadowRoot; const b = s.querySelector('.barra');
    return { sobra: document.documentElement.scrollWidth - innerWidth, arriba: b.getBoundingClientRect().top, alto: b.offsetHeight, chicos: [...b.querySelectorAll('button,select')].filter((x) => x.offsetHeight < 44 || x.offsetWidth < 44).length }; });
  ver(`${ancho} px: la barra cabe, queda fija y se puede tocar`, m.sobra <= 0 && m.arriba === 0 && m.alto < 70 && !m.chicos, JSON.stringify(m));
}
{ // convivencia con lo fijo del sistema
  const p = await abre({ cambia: (t, f) => (f.endsWith('index.html') ? t.replace('</head>', '<style>:root{--sb-arriba:0px}.cabecera{position:sticky;top:0}.lat{position:fixed;left:0;top:var(--sb-arriba)}main{min-height:3000px}</style></head>').replace('<main', '<div class="lat">x</div><main') : f.endsWith('config.js') ? t.replace("sistema: 'ejemplo-huertos',", "sistema: 'ejemplo-huertos', empuja: '.cabecera',") : t) });
  await p.evaluate(() => scrollTo(0, 900)); await listo(p);
  const m = await p.evaluate(() => ({ b: document.querySelector('[data-menu-de-pruebas]').shadowRoot.querySelector('.barra').getBoundingClientRect().bottom, c: document.querySelector('.cabecera').getBoundingClientRect().top, l: document.querySelector('.lat').getBoundingClientRect().top }));
  ver('Lo fijo del sistema y la barra lateral quedan debajo, sin taparse', Math.abs(m.b - m.c) <= 1 && Math.abs(m.b - m.l) <= 1, JSON.stringify(m));
}
for (const [que, archivo, fijo] of [['La barra de pasos de un formulario', 'formularios/codigo/plantillas/por-pasos.html', '.barra-fija'], ['La barra lateral del estándar', 'barra-lateral/sidebar-sedema.html', '.sb']]) {
  const p = await nav.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(new URL(`../../${archivo}`, import.meta.url).href);
  await p.addScriptTag({ path: resolve(RAIZ, 'menu-de-pruebas/menu-de-pruebas.js') });
  await p.evaluate(() => { MenuPruebas.iniciar({ version: '0.1', sistema: 'x', personas: [{ clave: 'a', nombre: 'A', papel: 'P' }], pantallas: [{ clave: 'p', nombre: 'P', persona: 'a', prueba: 'x' }], abrir() {} }); });
  await p.evaluate((f) => { const caja = document.querySelector(f).parentElement; caja.style.minHeight = '3000px'; scrollTo(0, 900); }, fijo); await p.waitForTimeout(200);
  const m = await p.evaluate((f) => ({ b: document.querySelector('[data-menu-de-pruebas]').shadowRoot.querySelector('.barra').getBoundingClientRect().bottom, c: document.querySelector(f).getBoundingClientRect().top }), fijo);
  ver(`${que} queda justo debajo, sin configurar nada`, Math.abs(m.b - m.c) <= 1, JSON.stringify(m));
}
{ // sistema de varias páginas: cada pantalla recarga
  const p = await abre({ cambia: (t, f) => (f.endsWith('config.js') ? t.replace('abrir({ persona, pantalla, caso, opciones }) {', "abrir({ pantalla }) { location.href = `?${pantalla}`; }, pone({ persona, pantalla, caso, opciones }) {").replace('configuracion.abrir(e)', 'configuracion.pone(e)') : t) });
  await accion(p, 'siguiente').click(); await p.waitForURL('**?nueva'); await p.waitForSelector('[data-accion=menu]'); const uno = await dentro(p);
  await accion(p, 'siguiente').click(); await p.waitForURL('**?mias'); await p.waitForSelector('[data-accion=menu]');
  ver('En un sistema de varias páginas conserva el lugar y el foco', uno === 'siguiente' && (await est(p)).pantalla === 'mias' && await p.getByRole('heading', { name: 'Mis solicitudes' }).isVisible(), uno);
}
{ // el sistema puede no moverse, y las personas pueden cambiar durante la prueba
  const p = await abre({ cambia: (t, f) => (f.endsWith('config.js') ? t.replace('abrir({ persona, pantalla, caso, opciones }) {', 'abrir({ persona, pantalla, caso, opciones }) { if (window.quieta) return false;').replace('personas: [', 'get personas() { return [...(window.nueva ? [{ clave: "nueva", nombre: "Cuenta Nueva", papel: "Revisión", pantalla: "bandeja" }] : []), ').replace("nota: 'Cuida el catálogo.' }\n    ],", "nota: 'Cuida el catálogo.' }]; },") : t) });
  await accion(p, 'siguiente').click(); await listo(p); await p.fill('#huerto', 'A medias'); await p.evaluate(() => { window.quieta = true; });
  await accion(p, 'siguiente').click(); await listo(p);
  ver('Si el sistema no se mueve, la barra regresa a donde estaba', (await est(p)).pantalla === 'nueva' && (await p.locator('.donde select').inputValue()) === '1' && (await p.inputValue('#huerto')) === 'A medias');
  await p.evaluate(() => { window.quieta = false; window.nueva = true; }); await menu(p, 'Entrar como otra persona', 'Cuenta Nueva'); await listo(p);
  ver('Una cuenta creada durante la prueba aparece en la lista', (await est(p)).persona === 'nueva' && (await est(p)).pantalla === 'bandeja' && !p.errores.length, p.errores.join());
}
for (const ancho of [375, 1280]) { // recuadros del sistema (dialog modal)
  const p = await abre({ ancho }); await accion(p, 'siguiente').click(); await listo(p);
  const alto = () => p.evaluate(() => document.querySelector('main').getBoundingClientRect().top); const y0 = await alto();
  await p.evaluate(() => {
    window.recuadro = (id, alto) => { const d = document.createElement('dialog'); d.id = id; d.innerHTML = `<button aria-label="Cerrar ${id}">x</button><input aria-label="Dato ${id}"><div style="height:${alto}px">Texto</div>`; d.querySelector('button').onclick = () => d.close(); document.body.append(d); d.showModal(); return d; };
    recuadro('uno', 1500); document.querySelector('#uno input').focus();
  }); await listo(p);
  const caja = async (id) => p.evaluate((x) => { const b = document.querySelector('[data-menu-de-pruebas]').shadowRoot.querySelector('.barra').getBoundingClientRect(); const d = document.getElementById(x).getBoundingClientRect(); return { b: b.bottom, arriba: b.top, ancho: b.width, d: d.top, fin: d.bottom, h: innerHeight, w: document.documentElement.clientWidth }; }, id);
  let c = await caja('uno');
  ver(`${ancho} px: con un recuadro alto abierto, la barra queda encima y no lo tapa`, c.arriba === 0 && c.ancho >= c.w && c.d >= c.b && c.fin <= c.h, JSON.stringify(c));
  ver(`${ancho} px: la página no se mueve y el foco sigue en el recuadro`, Math.abs(await alto() - y0) <= 1 && await p.evaluate(() => document.activeElement === document.querySelector('#uno input')), `${y0} ${await alto()}`);
  await accion(p, 'menu').click(); ver(`${ancho} px: el menú abre sobre el recuadro`, await p.locator('dialog').getByText('¿Qué quieres probar?').isVisible()); await p.keyboard.press('Escape');
  ver(`${ancho} px: Escape cierra solo el menú`, await p.evaluate(() => document.querySelector('#uno').open));
  await p.evaluate(() => { recuadro('dos', 100); }); await listo(p); await p.getByRole('button', { name: 'Cerrar dos' }).click(); await listo(p);
  ver(`${ancho} px: con dos recuadros, al cerrar el de encima la barra pasa al otro`, await p.evaluate(() => document.querySelector('[data-menu-de-pruebas]').parentNode.id) === 'uno');
  await p.evaluate(() => { document.querySelector('#uno').innerHTML = '<p>Contenido nuevo</p>'; }); await listo(p);
  ver(`${ancho} px: si el sistema repinta el recuadro, la barra sigue ahí`, await accion(p, 'siguiente').isVisible());
  await accion(p, 'siguiente').click(); await listo(p);
  ver(`${ancho} px: «Siguiente» avanza, cierra el recuadro y conserva el foco`, (await est(p)).pantalla === 'mias' && !(await p.evaluate(() => document.querySelector('#uno').open)) && await dentro(p) === 'siguiente' && await p.evaluate(() => !document.querySelector('[data-menu-de-pruebas]').closest('dialog') && !document.querySelector('[data-menu-de-pruebas-reserva]')));
  await p.evaluate(() => { recuadro('tres', 100).remove(); }); await listo(p);
  ver(`${ancho} px: si el recuadro se quita sin cerrarse, la barra regresa`, await accion(p, 'siguiente').isVisible() && !p.errores.length, p.errores.join());
}
{ // paradas que abren su propio recuadro, y salir con algo a medias
  const p = await abre({ cambia: (t, f) => (f.endsWith('config.js') ? t.replace('abrir({ persona, pantalla, caso, opciones }) {', `async abrir({ persona, pantalla, caso, opciones }) {
    if (window.medias) { const si = await new Promise((r) => { const q = document.createElement('dialog'); q.innerHTML = '<button>Seguir aquí</button><button>Salir</button>'; q.onclick = (ev) => { if (ev.target.tagName === 'BUTTON') { q.remove(); r(ev.target.textContent === 'Salir'); } }; document.body.append(q); q.showModal(); }); if (!si) return false; }
    const d = document.getElementById('propio') || document.body.appendChild(Object.assign(document.createElement('dialog'), { id: 'propio' })); d.close(); if (['nueva', 'mias'].includes(pantalla)) { d.textContent = pantalla; d.showModal(); }`) : t) });
  await accion(p, 'siguiente').click(); await listo(p); await accion(p, 'siguiente').click(); await listo(p);
  ver('El recuadro que abre la parada nueva se queda abierto', await p.evaluate(() => { const d = document.getElementById('propio'); return d.open && d.textContent.startsWith('mias'); }) && await dentro(p) === 'siguiente');
  await p.evaluate(() => { window.medias = true; }); await accion(p, 'siguiente').click(); await p.getByRole('button', { name: 'Seguir aquí' }).click(); await listo(p);
  ver('Si la persona se queda, su recuadro sigue abierto y la barra regresa', (await est(p)).pantalla === 'mias' && await p.evaluate(() => document.getElementById('propio').open));
  await accion(p, 'siguiente').click(); await p.getByRole('button', { name: 'Salir' }).click(); await listo(p);
  ver('Si decide salir, avanza y se cierra', (await est(p)).pantalla === 'bandeja' && !(await p.evaluate(() => document.getElementById('propio').open)) && !p.errores.length, p.errores.join());
}
{ // la persona cambia sin el menú, y un ajuste que no se acepta
  const p = await abre({ cambia: (t, f) => (f.endsWith('config.js') ? t.replace('alCambiar: ({ opciones }) => obligatorias(opciones)', `alCambiar: () => new Promise((r) => { const q = document.createElement('dialog'); q.innerHTML = '<button>Seguir aquí</button><button>Continuar</button>'; q.onclick = (ev) => { if (ev.target.tagName === 'BUTTON') { q.remove(); r(ev.target.textContent === 'Continuar'); } }; document.body.append(q); q.showModal(); })`) : t) });
  await p.evaluate(() => MenuPruebas.estoyEn('bandeja', 'revisa'));
  ver('Si la persona cambia sin el menú, la barra la toma', /Zutano/.test(await p.locator('.nota').textContent()) && (await p.locator('.donde select').inputValue()) === '3' && (await est(p)).persona === 'revisa');
  await p.evaluate(() => MenuPruebas.estoyEn('bandeja', 'no-existe')); ver('Una persona que no existe no cambia nada', (await est(p)).persona === 'revisa');
  const falla = async (boton) => { await accion(p, 'menu').click(); await p.getByText('Más opciones de prueba').click(); await p.getByLabel('Falla al guardar').check(); await p.getByRole('button', { name: boton }).click(); await listo(p); };
  await falla('Seguir aquí'); await accion(p, 'menu').click(); await p.getByText('Más opciones de prueba').click();
  ver('Si el sistema no acepta un ajuste, vuelve a como estaba', (await est(p)).respuesta === 'normal' && await p.getByLabel('Normal').isChecked() && !/Encendido/.test(await p.locator('.nota').textContent()));
  await p.keyboard.press('Escape'); await falla('Continuar'); await p.reload(); await p.waitForSelector('[data-accion=menu]');
  ver('Si lo acepta, se queda, también al recargar', (await est(p)).respuesta === 'falla' && !p.errores.length, p.errores.join());
}
{ // páginas con el sistema dentro de un marco
  const pagina = (dentro) => `data:text/html,${encodeURIComponent(`<!DOCTYPE html><html lang="es"><title>x</title><body><iframe title="x" srcdoc="${dentro}"></iframe><script>${readFileSync(resolve(RAIZ, 'menu-de-pruebas/menu-de-pruebas.js'), 'utf8')};MenuPruebas.iniciar({version:'0.1',sistema:'x',personas:[{clave:'a',nombre:'A',papel:'P'}],pantallas:[{clave:'p',nombre:'P',persona:'a',prueba:'x'}],abrir(){}})</script>`)}`;
  const lleno = await recorre(pagina('Hola'), nav); const vacio = await recorre(pagina(''), nav);
  ver('El recorrido lee el texto de los marcos y detecta uno vacío', !lleno.problemas.length && vacio.problemas.length === 2 && vacio.problemas.every((x) => x.includes('vacía')), [...lleno.problemas, ...vacio.problemas].join(' | '));
}
{ // sin almacenamiento del navegador
  const p = await abre({ cambia: (t, f) => (f.endsWith('index.html') ? t.replace('<head>', "<head><script>Object.defineProperty(window,'sessionStorage',{get(){throw new Error('bloqueado')}})</script>") : t) });
  await accion(p, 'siguiente').click(); await listo(p); ver('Funciona aunque el navegador no deje guardar', (await est(p)).pantalla === 'nueva' && !p.errores.length, p.errores.join());
}
if (AXE) {
  for (const ancho of [375, 1280]) {
    const p = await abre({ ancho }); await p.addScriptTag({ content: readFileSync(AXE, 'utf8') });
    const revisa = async (que) => { const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })); ver(`Accesibilidad ${ancho} px: ${que}`, !r.violations.length, r.violations.map((v) => `${v.id}: ${v.nodes[0].target}`).join(' | ')); };
    await revisa('barra'); await accion(p, 'menu').click(); await p.getByText('Más opciones de prueba').click(); await revisa('menú');
    await p.locator('dialog').getByRole('button', { name: 'Ir a un caso' }).click(); await revisa('casos');
  }
} else console.log('– Accesibilidad con axe: no corrió (falta npm install en formularios/)');
{ const { problemas, vistas } = await recorre(new URL('../ejemplo/index.html', import.meta.url).href, nav); ver(`Recorrido automático del ejemplo (${vistas} paradas)`, !problemas.length && vistas === 34, problemas.join(' | ')); }

await nav.close();
console.log(`\n${mal ? 'FALLA' : 'CORRECTO'} · ${n} comprobaciones, ${mal} con falla`);
process.exit(mal ? 1 : 0);
