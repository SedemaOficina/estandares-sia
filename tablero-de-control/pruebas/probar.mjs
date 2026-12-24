#!/usr/bin/env node
/* Prueba del tablero con una base simulada que aplica las mismas reglas de escritura que capacidades.json.
   Uso: node tablero-de-control/pruebas/probar.mjs [carpeta-de-capturas]   (necesita Playwright y Chromium) */
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(AQUI, 'tablero.html'), 'utf8'), datos = JSON.parse(readFileSync(resolve(AQUI, 'datos-ejemplo.json'), 'utf8'));
const cap = process.argv[2]; if (cap) mkdirSync(cap, { recursive:true });

const simula = ({ datos, yo, nivel }) => { // nivel: owner | interact | view
  const B = window.__B = JSON.parse(localStorage.getItem('__B') || 'null') || JSON.parse(JSON.stringify(datos)), oy = [];
  window.__escrituras = [];
  const col = c => { const docs = Object.keys(B).filter(k => k.startsWith(c + '/')).map(k => ({ id:k.slice(c.length + 1), exists:true, data:() => Object.freeze(JSON.parse(JSON.stringify(B[k]))) })); return { docs, size:docs.length, metadata:{ fromCache:false } }; };
  const mezcla = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mezcla({ ...(a[k] || {}) }, b[k]) : b[k]; return a; };
  const escribe = async (r, d, nuevo) => { await new Promise(x => setTimeout(x, 20));
    const propio = r === 'respuestas/' + yo && nivel !== 'view'; if (nivel !== 'owner' && !propio) throw { code:'invalid_argument', message:'regla' };
    if (!nuevo && !B[r]) throw { code:'invalid_argument', message:'no existe' };
    B[r] = nuevo ? d : mezcla({ ...B[r] }, d); window.__escrituras.push(r); localStorage.setItem('__B', JSON.stringify(B)); oy.forEach(([c, f]) => r.startsWith(c + '/') && f(col(c))); };
  const doc = r => ({ get:async () => ({ exists:!!B[r], data:() => B[r] }), set:d => escribe(r, d, true), update:d => escribe(r, d, false) });
  window.__externo = (r, d) => { B[r] = d; oy.forEach(([c, f]) => r.startsWith(c + '/') && f(col(c))); };
  const NOM = { DUENO:'Dueño de ejemplo', EJEMPLO_LUIS:'Luis' };
  const N = { db:{ doc, collection:c => ({ onSnapshot:f => { oy.push([c, f]); setTimeout(() => f(col(c)), 10); return () => {}; } }) },
    user:{ me:async () => ({ id:yo, name:NOM[yo] || '', isOwner:nivel === 'owner', canEdit:nivel === 'owner' }), profiles:async l => Object.fromEntries(l.map(i => [i, { id:i, name:NOM[i] || '' }])) } };
  window.claude = { use:async n => N[n] || null };
};
let mal = 0, n = 0; const ver = (t, ok, x = '') => { n++; if (!ok) mal++; console.log(`${ok ? '✓' : '✗'} ${t}${ok ? '' : ' · ' + x}`); };
const nav = await chromium.launch();
async function abre({ yo = 'DUENO', nivel = 'owner', d = datos, w = 1200, hash = '', tema = 'light' } = {}) {
  const c = await nav.newContext({ viewport:{ width:w, height:900 }, colorScheme:tema, timezoneId:'America/Mexico_City' }), p = await c.newPage(); p.errores = [];
  p.on('pageerror', e => p.errores.push(String(e))); await p.route('**/*', r => r.request().url().startsWith('http://t.local') ? r.fulfill({ contentType:'text/html; charset=utf-8', body:html }) : r.abort());
  await p.addInitScript(simula, { datos:d, yo, nivel }); await p.goto('http://t.local/' + hash); await p.waitForSelector('#t-resumen', { state:'attached' }); return p;
}
const base = p => p.evaluate(() => window.__B);
const foto = (p, x) => cap && p.screenshot({ path:`${cap}/${x}.png`, fullPage:true });
const ancho = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

{ // dueño
  const p = await abre(); await foto(p, 'resumen');
  ver('Dueño: abre en Resumen con cinco pestañas', await p.locator('#tabs button').count() === 5 && await p.locator('#v-resumen').isVisible());
  ver('Dueño: últimos cambios son cinco', await p.locator('#v-resumen .reng').count() === 5);
  await p.click('#t-preguntas'); await foto(p, 'preguntas');
  ver('Dueño: ve dos respuestas por revisar con autor y fecha', await p.locator('#revisar .tar').count() === 2 && /Ana · Otra respuesta · 24\/12\/2026, 09:10/.test(await p.locator('#revisar').innerText()), await p.locator('#revisar').innerText());
  ver('Dueño: la lista abre en sus preguntas', await p.locator('#lista-p .tar').count() === 1);
  await p.click('[id="au-EJEMPLO_ANA~P-02"]'); await p.waitForFunction(() => document.querySelectorAll('#revisar .tar').length === 1);
  const r = (await base(p))['revision/EJEMPLO_ANA~P-02']; ver('Autorizar guarda quién, cuándo y conserva la propuesta', r.estado === 'autorizada' && r.por === 'DUENO' && r.en && /motivo de la cancelación/.test(r.propuesta));
  await p.click('[id="ab-rvEJEMPLO_ANA~N-1"]'); await p.click('[id="dx-EJEMPLO_ANA~N-1"]');
  ver('Descartar pide motivo', /Escribe el motivo/.test(await p.locator('[id="me-EJEMPLO_ANA~N-1"]').innerText()));
  await p.fill('[id="mo-EJEMPLO_ANA~N-1"]', 'Se revisa después de la prueba'); await p.click('[id="dx-EJEMPLO_ANA~N-1"]'); await p.waitForFunction(() => document.querySelector('#revisar').hidden);
  ver('Descartada con su motivo', (await base(p))['revision/EJEMPLO_ANA~N-1'].motivo === 'Se revisa después de la prueba');
  await p.click('#ab-P-01'); await p.click('#gu-P-01'); ver('Sin elegir, no guarda', /Elige una respuesta/.test(await p.locator('#err-P-01').innerText()));
  await p.click('#op-P-01-otra'); await p.click('#gu-P-01'); ver('«Otra respuesta» pide texto', /Escribe tu respuesta/.test(await p.locator('#err-P-01').innerText()));
  await p.fill('#nota-P-01', 'Dos personas <b>x</b>');
  await p.evaluate(() => window.__externo('preguntas/P-07', { orden:7, para:'dueno', p:'Pregunta que llega mientras escribes', estado:'abierta', en:'2026-12-24T17:00:00Z' }));
  ver('Un cambio ajeno no borra lo que se escribe', await p.inputValue('#nota-P-01') === 'Dos personas <b>x</b>');
  await p.click('#gu-P-01'); await p.waitForFunction(() => !document.querySelector('#q-P-01'));
  await p.click('#fi-contestada'); const t = await p.locator('#q-P-01').innerText(); ver('Lo del dueño queda autorizado y el texto se muestra tal cual', /Autorizada, falta aplicarla/.test(t) && t.includes('<b>x</b>'), t);
  await p.click('#t-decisiones'); await foto(p, 'decisiones'); await p.fill('#buscar-d', 'calendario'); ver('Buscar en decisiones', await p.locator('#lista-d .reng').count() === 2);
  await p.click('#t-reglas'); await foto(p, 'reglas'); await p.click('#t-mapa'); await foto(p, 'mapa'); ver('Mapa: seis pasos', await p.locator('.mapa .paso').count() === 6);
  await p.locator('.mapa .paso').nth(2).click(); await p.waitForFunction(() => document.activeElement.id === 'nn-texto'); ver('Un paso del mapa abre la nota sobre ese paso', /^Paso /.test(await p.inputValue('#nn-sobre')));
  ver('Dueño: sin errores', !p.errores.length, p.errores.join()); }
{ // colaboradora
  const p = await abre({ yo:'EJEMPLO_ANA', nivel:'interact' }); await p.click('#t-preguntas'); await foto(p, 'colaboradora');
  ver('Colaboradora: ve lo suyo primero y no puede autorizar', await p.locator('#q-P-03').count() === 1 && await p.locator('#q-P-01').count() === 0 && await p.locator('#revisar').isHidden());
  await p.click('#ab-P-03'); await p.click('#op-P-03-acuerdo'); await p.click('#gu-P-03'); await p.waitForFunction(() => !document.querySelector('#q-P-03'));
  const b = await base(p); ver('Su respuesta se guarda en lo suyo, sin borrar las anteriores', b['respuestas/EJEMPLO_ANA'].items['P-03'].op === 'acuerdo' && b['respuestas/EJEMPLO_ANA'].items['P-02'].op === 'otra' && (await p.evaluate(() => window.__escrituras)).every(r => r === 'respuestas/EJEMPLO_ANA'));
  await p.click('#fi-contestada'); ver('Queda «Por revisar»', /Por revisar/.test(await p.locator('#q-P-03').innerText()));
  await p.click('#de-mias summary'); ver('Ve qué pasó con cada respuesta', /Aplicada/.test(await p.locator('#mias').innerText()));
  await p.fill('#nn-texto', 'Falta el proyector'); await p.click('#nota-nueva [type=submit]'); await p.waitForFunction(() => document.querySelector('#nn-texto').value === ''); ver('Agrega una observación', Object.values((await base(p))['respuestas/EJEMPLO_ANA'].notas).some(x => x.nota === 'Falta el proyector'));
  ver('Colaboradora: sin errores', !p.errores.length, p.errores.join()); }
{ // dos personas en la misma pregunta
  const p = await abre({ yo:'EJEMPLO_LUIS', nivel:'interact', hash:'#para-ana' }); ver('El enlace #para-ana abre las preguntas de esa persona', await p.locator('#q-P-03').isVisible());
  await p.click('#fi-contestada'); await p.click('#ab-P-02'); await p.click('#op-P-02-acuerdo'); await p.click('#gu-P-02'); await p.waitForFunction(() => window.__B['respuestas/EJEMPLO_LUIS']);
  await p.waitForFunction(() => document.querySelectorAll('#q-P-02 .resp').length === 2); ver('La respuesta de una persona no pisa la de otra', true); }
{ const p = await abre({ yo:'EJEMPLO_LUIS', nivel:'view', hash:'#preguntas' }); await p.click('#fi-todas'); await p.click('#ab-P-03'); await p.click('#op-P-03-otra'); await p.fill('#nota-P-03', 'No perder esto'); await p.click('#gu-P-03'); await p.waitForSelector('#permiso:not([hidden])');
  ver('Sin permiso: avisa y conserva lo escrito', /permiso de colaborador/.test(await p.locator('#permiso').innerText()) && await p.inputValue('#nota-P-03') === 'No perder esto'); }
{ const p = await abre({ yo:null, nivel:'view', hash:'#preguntas' }); ver('Sin cuenta reconocida: lo dice y no ofrece contestar', await p.locator('#permiso').isVisible() && await p.locator('#ab-P-03').isDisabled()); }
{ const d = JSON.parse(JSON.stringify(datos)); d['proyecto/ficha'].tamano = 'chico'; d['proyecto/ficha'].etapas = []; d['proyecto/ficha'].en = '2026-01-01T00:00:00Z'; for (const k in d) if (/^(decisiones|reglas|proyecto\/mapa|respuestas|revision)/.test(k)) delete d[k]; for (const k in d) if (k.startsWith('preguntas')) d[k].en = '2026-01-02T00:00:00Z';
  const p = await abre({ d, w:390 }); await foto(p, 'chico-celular'); ver('Proyecto chico: una sola página, sin pestañas', await p.locator('nav').isHidden() && await p.locator('#v-resumen').isVisible() && await p.locator('#v-preguntas').isVisible() && await p.locator('#v-decisiones').isHidden()); ver('Avisa si lleva más de 7 días sin cambios', /Lleva \d+ días sin cambios/.test(await p.locator('#fecha').innerText())); }
for (const w of [360, 390, 720, 1200]) for (const tema of ['light', 'dark']) { const p = await abre({ w, tema }); let ok = true; for (const t of ['resumen', 'preguntas', 'decisiones', 'reglas', 'mapa']) { await p.click('#t-' + t); ok &&= await ancho(p); if (cap && (w === 390 || (w === 1200 && tema === 'dark'))) await foto(p, `${t}-${w}-${tema}`); } ver(`Sin desbordes a ${w} px, tema ${tema}`, ok && !p.errores.length, p.errores.join()); }
await nav.close(); console.log(`${mal ? 'CON FALLA' : 'CORRECTO'} · ${n} comprobaciones, ${mal} con falla`); process.exit(mal ? 1 : 0);
