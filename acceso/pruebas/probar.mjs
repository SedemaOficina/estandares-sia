#!/usr/bin/env node
/* Prueba del acceso con sus dos ejemplos: de tú con correo, y de usted con CURP y el correo apagado.
   Uso: node acceso/pruebas/probar.mjs   (necesita Playwright y Chromium; con axe-core en formularios/, también revisa accesibilidad) */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recorre } from '../../menu-de-pruebas/pruebas/recorrer.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(existsSync(resolve(RAIZ, 'formularios/node_modules')) ? resolve(RAIZ, 'formularios/package.json') : import.meta.url)('playwright');
const AXE = resolve(RAIZ, 'formularios/node_modules/axe-core/axe.min.js');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const EJ = 'http://t.local/acceso/ejemplo/';
let n = 0; let mal = 0;
const ver = (que, ok, x = '') => { n++; if (!ok) mal++; console.log(`${ok ? '✓' : '✗'} ${que}${ok ? '' : ` · ${x}`}`); };
const nav = await chromium.launch();

async function abre(pagina = 'index.html', { ancho = 1280, sinPruebas = false, api = null, cambia = (t) => t } = {}) {
  const contexto = await nav.newContext({ viewport: { width: ancho, height: 800 } }); const p = await contexto.newPage(); p.errores = []; p.fuera = [];
  p.on('pageerror', (e) => p.errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/status of 4|status of 5|ERR_/.test(m.text())) p.errores.push(m.text()); });
  await contexto.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.host !== 't.local') { p.fuera.push(u.href); return r.abort(); }
    if (u.pathname.startsWith('/acceso/') && r.request().method() === 'POST') return api ? api(r, u.pathname.split('/').pop(), r.request().postDataJSON()) : r.fulfill({ status: 500, body: '' });
    const f = resolve(RAIZ, `.${decodeURIComponent(u.pathname)}`);
    if (!f.startsWith(RAIZ) || !extname(f) || !existsSync(f)) return r.fulfill({ contentType: 'text/html', body: '<title>Dentro</title>Dentro' });
    let cuerpo = readFileSync(f);
    if (extname(f) === '.html') { cuerpo = cuerpo.toString(); if (sinPruebas) cuerpo = cuerpo.replace(/<!-- SOLO PRUEBAS: no va[\s\S]*?simulado\.js"><\/script>/, '').replace(/<!-- SOLO PRUEBAS: estas[\s\S]*?config\.js"><\/script>/, ''); }
    if (/config\.js$/.test(f)) cuerpo = cambia(cuerpo.toString());
    return r.fulfill({ contentType: `${TIPOS[extname(f)] || 'text/plain'}; charset=utf-8`, body: cuerpo });
  });
  await p.goto(EJ + pagina); await p.waitForSelector('.acceso'); return p;
}
const json = (r, estado, cuerpo) => r.fulfill({ status: estado, contentType: 'application/json', body: JSON.stringify(cuerpo) });
const titulo = (p) => p.locator('.acceso-vista:not([hidden]) h2').textContent();
const manda = (p, v) => p.click(`#acceso-form-${v} [type=submit]`);
const llena = async (p, v, d) => { for (const [k, x] of Object.entries(d)) await p.fill(`#${v}-${k}`, x); };

{ // conexión real: lo que viaja y a dónde se llega
  const pedidos = [];
  const p = await abre('index.html?volver=/panel', { sinPruebas: true, api: (r, ruta, d) => { pedidos.push([ruta, d]); return json(r, 200, {}); } });
  await llena(p, 'entrar', { correo: 'fulana@ejemplo.local', contrasena: 'oficina2026 ejemplo' });
  await p.getByRole('checkbox', { name: 'Mostrar contraseña' }).check();
  ver('«Mostrar contraseña» destapa lo escrito', await p.getAttribute('#entrar-contrasena', 'type') === 'text');
  await manda(p, 'entrar'); await p.waitForURL('http://t.local/panel');
  ver('Entrar manda la cuenta y la contraseña, y regresa a la página que pidió la sesión', JSON.stringify(pedidos) === JSON.stringify([['entrar', { correo: 'fulana@ejemplo.local', contrasena: 'oficina2026 ejemplo' }]]), JSON.stringify(pedidos));
  ver('Nada sale a otro sitio y la consola queda limpia', !p.fuera.length && !p.errores.length, [...p.fuera, ...p.errores].join());
  await p.context().close();
}
{ // al entrar no queda ninguna contraseña en la página que se deja, tampoco con alEntrar
  const p = await abre('index.html', { sinPruebas: true, api: (r, ruta) => json(r, 200, ruta === 'entrar' ? { temporal: true } : {}), cambia: (t) => t.replace("trato: 'tu',", "trato: 'tu', alEntrar: () => { window.ENTRO = [...document.querySelectorAll('input:not([type=checkbox])')].map((x) => x.value).join(''); },") });
  await llena(p, 'entrar', { correo: 'fulana@ejemplo.local', contrasena: 'temporal-1' }); await manda(p, 'entrar'); await p.waitForSelector('#temporal-nueva');
  await llena(p, 'temporal', { nueva: 'oficina2026 ejemplo', otra: 'oficina2026 ejemplo' }); await manda(p, 'temporal'); await p.waitForFunction(() => window.ENTRO !== undefined);
  ver('Al entrar con la temporal no queda nada escrito', await p.evaluate(() => window.ENTRO) === ''); await p.context().close();
  const q = await abre('index.html', { sinPruebas: true, api: (r) => json(r, 200, {}), cambia: (t) => t.replace("trato: 'tu',", "trato: 'tu', alEntrar: () => { window.ENTRO = document.getElementById('entrar-contrasena').value; },") });
  await llena(q, 'entrar', { correo: 'fulana@ejemplo.local', contrasena: 'oficina2026 ejemplo' }); await manda(q, 'entrar'); await q.waitForFunction(() => window.ENTRO !== undefined);
  ver('Al entrar no queda la contraseña escrita', await q.evaluate(() => window.ENTRO) === ''); await q.context().close();
}
{ // la respuesta que llega tarde no mueve a quien ya cambió de pantalla
  let suelta; const p = await abre('index.html#olvide', { sinPruebas: true, api: (r) => new Promise((ya) => { suelta = () => ya(json(r, 200, {})); }) });
  await llena(p, 'olvide', { correo: 'fulana@ejemplo.local' }); await manda(p, 'olvide'); while (!suelta) await p.waitForTimeout(20);
  await p.locator('[data-vista=olvide] .btn-atras').click(); await llena(p, 'entrar', { correo: 'zutano@ejemplo.local', contrasena: 'x' }); await suelta(); await p.waitForTimeout(200);
  ver('Una respuesta tardía no cambia de pantalla ni borra lo escrito', await titulo(p) === 'Inicia sesión' && await p.inputValue('#entrar-correo') === 'zutano@ejemplo.local'); await p.context().close();
}
{ // lo mismo al guardar la contraseña con el código: la cuenta que escribe después es la suya
  let suelta; const p = await abre('index.html#codigo', { sinPruebas: true, api: (r) => new Promise((ya) => { suelta = () => ya(json(r, 200, {})); }) });
  await llena(p, 'codigo', { correo: 'fulana@ejemplo.local', codigo: '482913', nueva: 'oficina2026 ejemplo', otra: 'oficina2026 ejemplo' }); await manda(p, 'codigo'); while (!suelta) await p.waitForTimeout(20);
  await p.locator('[data-vista=codigo] .btn-atras').click(); await llena(p, 'entrar', { correo: 'zutano@ejemplo.local', contrasena: 'x' }); await suelta(); await p.waitForTimeout(200);
  ver('Contraseña guardada que se confirma tarde: avisa sin cambiar la cuenta escrita', await p.inputValue('#entrar-correo') === 'zutano@ejemplo.local' && await p.inputValue('#entrar-contrasena') === 'x' && /guardada|lista/i.test(await p.textContent('[data-vista=entrar]'))); await p.context().close();
}
{ // ?volver= de otro sitio
  const p = await abre('index.html', { sinPruebas: true });
  const r = await p.evaluate(() => ['https://malo.ejemplo/x', '//malo.ejemplo/x', 'javascript:alert(1)', '/\\malo.ejemplo', 'http://['].map((v) => Acceso.destino('./', `?volver=${encodeURIComponent(v)}`)));
  ver('«volver» nunca lleva a otro sitio ni ejecuta nada', r.every((x) => x === './'), r.join());
  await p.context().close();
}
{ // rechazos del servidor
  let responde = null;
  const p = await abre('index.html', { sinPruebas: true, api: (r) => responde(r) });
  const prueba = async (que, f, espera) => { responde = f; await llena(p, 'entrar', { correo: 'fulana@ejemplo.local', contrasena: 'x' }); await manda(p, 'entrar'); const a = p.locator('#acceso-form-entrar [data-estado-envio]'); await a.waitFor(); const t = (await a.textContent()).trim();
    ver(que, espera.test(t) && await p.inputValue('#entrar-correo') === 'fulana@ejemplo.local' && await a.evaluate((e) => e === document.activeElement), t); };
  await prueba('El rechazo dice lo que manda el servidor y conserva la cuenta', (r) => json(r, 401, { codigo: 'NO', mensaje: 'Los datos no coinciden.' }), /^Los datos no coinciden\.$/);
  await prueba('El texto del servidor entra como texto, nunca como HTML', (r) => json(r, 401, { mensaje: '<img src=x>' }), /^<img src=x>$/);
  await prueba('429 sin texto: demasiados intentos', (r) => r.fulfill({ status: 429, body: '' }), /Demasiados intentos/);
  await prueba('500: el sistema no responde', (r) => r.fulfill({ status: 500, body: '<h1>Error</h1>' }), /no responde/);
  await prueba('Red cortada: se dice y se puede reintentar', (r) => r.abort(), /no responde|Sin conexión/);
  await p.context().close();
}
{ // contraseña olvidada de principio a fin
  const pedidos = []; let falla = '';
  const p = await abre('index.html', { sinPruebas: true, api: (r, ruta, d) => { pedidos.push([ruta, d]); const f = falla; falla = ''; return f ? json(r, 422, { codigo: f, mensaje: 'Revisa esto.' }) : json(r, 200, {}); } });
  await p.fill('#entrar-correo', 'fulana@ejemplo.local'); await p.click('text=¿Olvidaste tu contraseña?');
  ver('La cuenta escrita pasa a la siguiente pantalla', await p.inputValue('#olvide-correo') === 'fulana@ejemplo.local' && p.url().endsWith('#olvide'));
  ver('El foco va al título', await p.evaluate(() => document.activeElement.id) === 'acceso-t-olvide');
  await manda(p, 'olvide'); await p.waitForSelector('#codigo-codigo');
  ver('La respuesta no revela si la cuenta existe', /^Si la cuenta existe/.test(await p.locator('[data-acceso-aviso=codigo] .aviso-texto').textContent()));
  ver('«Pedir otro código» espera un minuto', /^Pedir otro en \d+ s$/.test(await p.textContent('#acceso-otro')) && await p.getAttribute('#acceso-otro', 'aria-disabled') === 'true');
  await p.evaluate(() => document.getElementById('acceso-otro').click());
  ver('Mientras espera, no pide otro', pedidos.length === 1);
  await p.locator('#codigo-codigo').pressSequentially('482 913');
  ver('El código se acepta con espacios', await p.inputValue('#codigo-codigo') === '482913');
  for (const [v, re] of [['corta1', /al menos 10/], ['solamente letras', /letras y números/], ['fulana 2026 xx', /No uses tu correo/]]) {
    await p.fill('#codigo-nueva', v); await p.locator('#codigo-nueva').blur(); const t = await p.locator('[data-vista=codigo] [data-campo=nueva] .err').textContent(); ver(`Contraseña «${v}»: dice qué le falta`, re.test(t), t);
  }
  await llena(p, 'codigo', { nueva: 'oficina2026 ejemplo', otra: 'distinta2026' }); await manda(p, 'codigo');
  ver('Dos contraseñas distintas no se envían', pedidos.length === 1 && /no coinciden/.test(await p.locator('[data-vista=codigo] [data-campo=otra] .err').textContent()));
  await p.fill('#codigo-otra', 'oficina2026 ejemplo'); falla = 'CODIGO_INVALIDO'; await manda(p, 'codigo');
  await p.locator('[data-vista=codigo] [data-campo=codigo] .err').getByText('Revisa esto.').waitFor(); ver('El código rechazado se marca en su campo', true);
  falla = 'NUEVA_INVALIDA'; await p.fill('#codigo-codigo', '482913'); await manda(p, 'codigo');
  await p.locator('[data-vista=codigo] [data-campo=nueva] .err').getByText('Revisa esto.').waitFor(); ver('La contraseña rechazada se marca en su campo', true);
  await p.fill('#codigo-nueva', 'oficina2026 ejemplo 2'); await p.fill('#codigo-otra', 'oficina2026 ejemplo 2'); await manda(p, 'codigo');
  await p.getByText('Contraseña guardada.').waitFor();
  ver('Al guardar vuelve a entrar, con la cuenta puesta y el cursor en la contraseña', await p.inputValue('#entrar-correo') === 'fulana@ejemplo.local' && await p.evaluate(() => document.activeElement.id) === 'entrar-contrasena');
  ver('Lo que viaja con el código', JSON.stringify(pedidos.at(-1)) === JSON.stringify(['codigo', { correo: 'fulana@ejemplo.local', codigo: '482913', nueva: 'oficina2026 ejemplo 2' }]), JSON.stringify(pedidos.at(-1)));
  await p.goBack(); ver('«Atrás» del navegador regresa al código, sin contraseñas escritas ni errores', await titulo(p) === 'Crea tu contraseña' && !await p.inputValue('#codigo-nueva') && !await p.locator('.resumen-errores, [aria-invalid=true]').count());
  ver('Ningún dato va en la dirección', !/fulana|482913|oficina/.test(p.url())); ver('Consola limpia', !p.errores.length, p.errores.join());
  await p.context().close();
}
{ // pedir otro código
  const pedidos = []; const p = await abre('index.html#codigo', { sinPruebas: true, api: (r, ruta, d) => { pedidos.push([ruta, d]); return json(r, 200, { mensaje: 'Va otro código.' }); } });
  ver('El botón del correo (#codigo) abre su pantalla', await titulo(p) === 'Crea tu contraseña');
  await p.click('#acceso-otro'); ver('Sin cuenta escrita, la pide', !pedidos.length && /Escribe tu correo/.test(await p.textContent('[data-acceso-aviso=codigo]')));
  await llena(p, 'codigo', { correo: 'fulana@ejemplo.local', codigo: '111111' }); await p.click('#acceso-otro'); await p.getByText('Va otro código.').waitFor();
  ver('El nuevo borra el anterior y enfoca el campo', !await p.inputValue('#codigo-codigo') && await p.evaluate(() => document.activeElement.id) === 'codigo-codigo' && pedidos[0][0] === 'olvide');
  await p.context().close();
}
{ // contraseña temporal
  const pedidos = []; const p = await abre('usted.html', { sinPruebas: true, api: (r, ruta, d) => { pedidos.push([ruta, d]); return json(r, 200, ruta === 'entrar' ? { temporal: true } : {}); } });
  ver('Con el correo apagado no se ofrece código', !await p.getByText('Tengo un código').count());
  await llena(p, 'entrar', { curp: 'pegj900515hdfrrn09', contrasena: 'temporal-1' }); await manda(p, 'entrar'); await p.waitForSelector('#temporal-nueva');
  ver('Con contraseña temporal pide crear una propia', await titulo(p) === 'Cambie su contraseña temporal');
  await llena(p, 'temporal', { nueva: 'una frase larga', otra: 'una frase larga' }); await manda(p, 'temporal'); await p.waitForURL(/dentro-usted/);
  ver('Manda la anterior y la nueva, y entra', JSON.stringify(pedidos) === JSON.stringify([['entrar', { curp: 'PEGJ900515HDFRRN09', contrasena: 'temporal-1' }], ['contrasena', { actual: 'temporal-1', nueva: 'una frase larga' }]]), JSON.stringify(pedidos));
  await p.context().close();
  const q = await abre('usted.html#codigo', { sinPruebas: true }); ver('#codigo con el correo apagado abre la entrada', await titulo(q) === 'Inicie sesión');
  await q.click('text=¿Olvidó su contraseña?'); ver('«¿Olvidó…?» dice a quién pedir la temporal, una sola vez', await q.locator('a[href^="tel:"]:visible').count() === 1);
  await q.context().close();
}
{ // aviso de sesión y configuración
  const p = await abre('index.html?aviso=sesion', { sinPruebas: true }); ver('?aviso=sesion dice que la sesión terminó', /Tu sesión terminó/.test(await p.textContent('[data-acceso-aviso=entrar]')));
  const m = await p.evaluate(() => Acceso.comprobar({ trato: 'vos', cuenta: 'x', soporte: {}, contrasena: { minimo: 4 } }).join('\n'));
  for (const t of ['nombre', 'trato', 'cuenta', 'logo', 'soporte', 'minimo']) ver(`La comprobación detecta: ${t}`, m.includes(`«${t}`) || m.includes(`.${t}»`), m);
  const claves = await p.evaluate(() => { const k = (o) => Object.keys(o).filter((x) => x !== 'formulario').sort().join(); return k(Acceso.TEXTOS.tu) === k(Acceso.TEXTOS.usted); }); ver('De tú y de usted tienen los mismos textos', claves);
  await p.context().close();
}
{ // de usted, ningún texto tutea
  const p = await abre('usted.html', { cambia: (t) => t.replace('correo: false', 'correo: true') });
  let todo = '';
  for (const v of ['entrar', 'olvide', 'codigo', 'temporal']) { await p.evaluate((x) => ACCESO.muestra(x), v); await p.evaluate((x) => ACCESO.formas[x].querySelector('[type=submit]').click(), v); todo += await p.locator('.acceso').innerText(); }
  for (const x of ['ABC', 'PEGJ901315HDFRRN09', 'PEGJ900515HXXRRN09', 'PEGJ900515HDFRRN01']) { await p.evaluate(() => ACCESO.muestra('entrar')); await p.fill('#entrar-curp', x); await p.locator('#entrar-curp').blur(); todo += await p.locator('.acceso').innerText(); }
  const tutea = todo.match(/\b(tu|tus|tuya|tienes|te|revisa|escribe|usa|completa(?= «)|pide|escríbela|revísala|crea|cambia|escribiste|puedes|hayas)(?=[\s.,«:;]|$)/gi); ver('De usted, ningún texto tutea', !tutea, String(tutea)); await p.context().close();
}
{ // anchos, objetivos táctiles y accesibilidad en cada pantalla
  for (const pag of ['index.html', 'usted.html']) for (const ancho of [320, 390, 768, 1024, 1280]) {
    const p = await abre(pag, { ancho, sinPruebas: true }); const malas = [];
    if (existsSync(AXE)) await p.addScriptTag({ path: AXE });
    for (const v of ['entrar', 'olvide', 'codigo', 'temporal']) for (const errores of [false, true]) {
      if (!await p.locator(`[data-vista=${v}]`).count()) continue;
      await p.evaluate(([x, e]) => { ACCESO.muestra(x); const f = ACCESO.formas[x]; if (e && f) f.querySelector('[type=submit]').click(); }, [v, errores]);
      const r = await p.evaluate(async () => ({ sobra: document.documentElement.scrollWidth - innerWidth,
        chicos: [...document.querySelectorAll('.acceso button, .acceso input:not([type=checkbox]), .acceso label.casilla, .acceso .btn-atras, .acceso .btn-enlace')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.className),
        axe: window.axe ? (await axe.run()).violations.map((x) => `${x.id}: ${x.nodes[0].target}`) : [] }));
      if (r.sobra > 0 || r.chicos.length || r.axe.length) malas.push(`${v}${errores ? ' con errores' : ''}: ${JSON.stringify(r)}`);
    }
    ver(`${pag} a ${ancho} px: sin desborde, 44 px y axe${existsSync(AXE) ? '' : ' (axe no está)'}`, !malas.length && !p.errores.length, [...malas, ...p.errores].join(' | ')); await p.context().close();
  }
}
{ // el menú de pruebas recorre todo
  const { pathToFileURL } = await import('node:url');
  for (const pag of ['index.html', 'usted.html']) { const r = await recorre(pathToFileURL(resolve(RAIZ, 'acceso/ejemplo', pag)).href, nav); ver(`${pag}: el menú abre las ${r.vistas} paradas`, !r.problemas.length && r.vistas > 0, r.problemas.join(' | ')); }
}
await nav.close();
console.log(`\n${mal ? 'FALLA' : 'CORRECTO'} · ${n} comprobaciones, ${mal} con falla`); process.exit(mal ? 1 : 0);
