#!/usr/bin/env node
/* Prueba de los errores y avisos y de los casos de la sesión, de tú y de usted.
   Uso: node errores-y-avisos/pruebas/probar.mjs   (necesita Playwright y Chromium; con axe-core en formularios/, también revisa accesibilidad) */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { recorre } from '../../menu-de-pruebas/pruebas/recorrer.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(existsSync(resolve(RAIZ, 'formularios/node_modules')) ? resolve(RAIZ, 'formularios/package.json') : import.meta.url)('playwright');
const AXE = resolve(RAIZ, 'formularios/node_modules/axe-core/axe.min.js');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const ERR = 'errores-y-avisos/ejemplo/', SES = 'acceso/ejemplo/';
let n = 0; let mal = 0;
const ver = (que, ok, x = '') => { n++; if (!ok) mal++; console.log(`${ok ? '✓' : '✗'} ${que}${ok ? '' : ` · ${x}`}`); };
const nav = await chromium.launch();

async function abre(pagina, { ancho = 1280, conMenu = false, js = true, falta = null, cambia = (t) => t, guion = null } = {}) {
  const contexto = await nav.newContext({ viewport: { width: ancho, height: 800 }, javaScriptEnabled: js }); const p = await contexto.newPage(); p.errores = [];
  p.on('pageerror', (e) => p.errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|status of/.test(m.text())) p.errores.push(m.text()); });
  await contexto.route('**/*', (r) => {
    const u = new URL(r.request().url()); if (u.host !== 't.local') { p.errores.push(`sale a ${u.href}`); return r.abort(); }
    const f = resolve(RAIZ, `.${decodeURIComponent(u.pathname)}`);
    if (!f.startsWith(RAIZ) || !extname(f) || !existsSync(f) || (falta && falta.test(f))) return r.fulfill({ status: 404, contentType: 'text/html', body: '' });
    let cuerpo = readFileSync(f);
    if (extname(f) === '.html' && !conMenu) cuerpo = cuerpo.toString().replace(/<!-- SOLO PRUEBAS: estas[\s\S]*?config\.js"><\/script>/, '');
    if (/config\.js$/.test(f)) cuerpo = cambia(cuerpo.toString());
    return r.fulfill({ contentType: `${TIPOS[extname(f)] || 'text/plain'}; charset=utf-8`, body: cuerpo });
  });
  if (guion) await p.addInitScript(guion);
  await p.goto(`http://t.local/${pagina}`); return p;
}
const texto = (p, s) => p.locator(s).first().innerText();
const cierra = (p) => p.context().close();

const PARTES = {
  async paginas() {
    const p = await abre(`${ERR}index.html`);
    const lee = (e) => p.evaluate(async (x) => { Sistema.trae = async () => { throw Object.assign(new Error('x'), x); }; await Sistema.lista(); const m = document.getElementById('contenido'); return [m.dataset.sistema, document.activeElement.textContent]; }, e);
    ver('500: página de falla, con el foco en el título', JSON.stringify(await lee({ respuesta: 500 })) === '["falla","Algo falló de nuestro lado"]');
    ver('503: mantenimiento', (await lee({ respuesta: 503 }))[0] === 'mantenimiento');
    ver('Sin respuesta: sin conexión', (await lee({ sinRespuesta: true }))[0] === 'internet');
    ver('Un error del propio sistema no se disfraza de falta de internet', (await lee({ name: 'TypeError' }))[0] === 'falla');
    const sin = p.evaluate(() => new Promise((ya) => document.addEventListener('avisos:sin-sesion', () => ya(true), { once: true }))); await p.waitForTimeout(50); await lee({ respuesta: 401 }); ver('401: se avisa a la sesión y no se pinta una falla', await sin && !await p.locator('.sis').count());
    await p.evaluate(() => { AVISOS.configuracion.tardaMs = 50; Sistema.trae = () => new Promise((ya) => { window.LLEGA = () => ya([['PRUEBA-1', 'Pala']]); }); Sistema.lista(); });
    await p.getByText('Está tardando').waitFor(); await p.evaluate(() => LLEGA()); await p.getByText('Pala · PRUEBA-1').waitFor(); ver('Si tarda se dice, y al llegar los datos se quita solo', !await p.locator('.sis').count());
    const folio = async (f) => { await p.evaluate((x) => AVISOS.noEncontrado({ que: 'ese préstamo', folio: x }), f); return texto(p, '.sis'); };
    ver('El folio se repite si parece folio', /PRUEBA-9999/.test(await folio('PRUEBA-9999'))); ver('Un enlace ajeno no pone un mensaje en la pantalla', !/Llame|<img/.test(await folio('Llame al 55 0000 0000 <img src=x>')));
    ver('Lo que había queda escondido, no borrado', await p.locator('#pantalla').isHidden() && await p.locator('#pantalla li').count() === 1);
    ver('Los iconos se ven aunque la página no tenga formulario', await p.evaluate(() => document.querySelector('.sis-lado .icono use').getBBox().width > 0));
    const pide = (r) => p.evaluate(async (x) => { window.fetch = async () => { if (x === 'red') throw new TypeError('x'); return new Response('{}', { status: x }); }; try { await Avisos.pide('/x'); return 'bien'; } catch (e) { return e.respuesta || (e.sinRespuesta && 'sin respuesta'); } }, r);
    ver('Avisos.pide marca cada falla', JSON.stringify([await pide(200), await pide(500), await pide('red')]) === '["bien",500,"sin respuesta"]');
    const claves = await p.evaluate(() => Object.keys(Avisos.TEXTOS.tu).sort().join() === Object.keys(Avisos.TEXTOS.usted).sort().join()); ver('De tú y de usted tienen los mismos textos', claves);
    const m = await p.evaluate(() => Avisos.comprobar({ trato: 'vos', soporte: {} }).join('\n')); for (const t of ['nombre', 'clave', 'trato', 'soporte']) ver(`La comprobación detecta: ${t}`, m.includes(`«${t}»`), m);
    ver('Consola limpia', !p.errores.length, p.errores.join()); await cierra(p);
  },
  async arranque() {
    const a = await abre(`${ERR}index.html`, { js: false }); ver('Con JavaScript apagado, lo explica y no se ve lo demás', await a.locator('main .sis h2').isVisible() && await a.locator('#pantalla').isHidden()); await cierra(a);
    const b = await abre(`${ERR}index.html`, { guion: () => { delete Element.prototype.replaceChildren; } }); ver('Navegador viejo: lo dice', await b.getByText('Este navegador no puede abrir el sistema').isVisible()); await cierra(b);
    const c = await abre(`${ERR}index.html`, { falta: /formkit\.core\.js$/ }); await c.getByText('Algo falló de nuestro lado').waitFor(); ver('Si un guion no llega, no se queda en blanco', await c.getByRole('button', { name: 'Intentar de nuevo' }).isVisible()); await cierra(c);
  },
  async fijas() {
    for (const [f, t] of [['404.html', 'No encontramos esta página'], ['mantenimiento.html', 'El sistema está en mantenimiento'], ['usted/404.html', 'No encontramos esta página'], ['usted/mantenimiento.html', 'El sistema está en mantenimiento']]) {
      for (const ancho of [320, 1280]) {
        const p = await abre(ERR + f, { ancho }); const pedidos = []; p.on('request', (r) => pedidos.push(r.url())); await p.reload(); 
        const r = await p.evaluate(() => ({ sobra: document.documentElement.scrollWidth - innerWidth, logo: document.querySelector('header img').naturalWidth, alto: document.querySelector('.btn').getBoundingClientRect().height, fondo: getComputedStyle(document.querySelector('header')).borderBottomColor, h: document.querySelector('h1').textContent }));
        ver(`${f} a ${ancho} px: abre sola, con logotipo y estilo`, r.h === t && r.sobra <= 0 && r.logo > 0 && r.alto >= 44 && r.fondo === 'rgb(178, 142, 92)' && pedidos.filter((x) => !x.startsWith('data:')).length === 1 && !p.errores.length, JSON.stringify([r, pedidos.length, p.errores])); await cierra(p);
      }
    }
    const p = await abre(`${ERR}index.html`); await p.evaluate(() => { const h = new Date().toLocaleString('sv-SE', { timeZone: 'America/Mexico_City' }).slice(0, 10); AVISOS.programaMantenimiento(`${h} 00:00-23:59`); }); await p.goto(`http://t.local/${ERR}mantenimiento.html`);
    ver('mantenimiento.html dice a qué hora regresar', /hoy a las 23:59/.test(await texto(p, 'main')), await texto(p, 'main')); await cierra(p);
  },
  async avisos() {
    const p = await abre(`${ERR}index.html`); await p.evaluate(() => { Sistema.solicitud(); }); await p.fill('#uso', 'Sembrar'); await p.context().setOffline(true); await p.getByText('Sin conexión').waitFor();
    ver('Sin internet: avisa sin quitar el cursor ni lo escrito', await p.evaluate(() => document.activeElement.id) === 'uso' && await p.inputValue('#uso') === 'Sembrar');
    await p.context().setOffline(false); await p.getByText('Volvió la conexión').waitFor(); ver('Al volver, sustituye al aviso anterior', !await p.locator('[data-franja="sin-red"]').count());
    await p.evaluate(() => { window.fetch = async () => new Response('0.2\n'); return AVISOS.revisaVersion(true); }); ver('La versión nueva no interrumpe si hay algo a medias', !await p.getByText('Hay una versión nueva').count());
    await p.evaluate(() => { AVISOS.enviado(); return AVISOS.revisaVersion(true); }); ver('Sin nada a medias, la versión nueva se avisa', await p.getByText('Hay una versión nueva').isVisible());
    await p.evaluate(() => { document.querySelector('[data-franja="version"]').remove(); window.fetch = async () => new Response('<html>'); return AVISOS.revisaVersion(true); }); ver('Una respuesta que no es un número de versión no avisa', !await p.getByText('Hay una versión nueva').count());
    ver('El periodo mal escrito no avisa', await p.evaluate(() => [Avisos.periodo('mañana'), Avisos.periodo('2026-12-28 15:00-14:00'), Avisos.periodo('2026-12-28 09:00-10:00').desde].join()) === ',,9:00');
    /* Envío que tardó */
    const envia = async (llego) => { await p.evaluate((x) => { Sistema.llego = async () => { if (x === 'falla') throw new Error('x'); return x; }; Sistema.envios = 0; Sistema.envia = async () => { Sistema.envios++; throw new Error('plazo'); }; const f = Sistema.solicitud(); f.elements.uso.focus(); f.elements.uso.value = 'Sembrar'; f.requestSubmit(); }, llego); };
    await envia(false); await p.waitForTimeout(100); await p.click('main [type=submit]', { force: true }); ver('Mientras revisa no deja enviar otra vez', await p.evaluate(() => Sistema.envios) === 1); await p.getByText('No llegó tu solicitud').waitFor(); ver('No llegó: conserva lo escrito y deja enviar', await p.inputValue('#uso') === 'Sembrar' && !await p.locator('main [type=submit][aria-disabled]').count());
    await envia('falla'); await p.getByText('No pudimos revisar').waitFor(); await p.waitForTimeout(50); ver('No se pudo revisar: dice dónde y deja enviar', /«Préstamos»/.test(await texto(p, '[data-estado-envio]')) && !await p.locator('main [type=submit][aria-disabled]').count());
    await envia(true); await p.getByText('Solicitud recibida').waitFor(); ver('Si llegó, muestra el acuse y no se duplica', await p.evaluate(() => Sistema.envios) === 1);
    /* No se sabe si llegó */
    const falla = (hace) => p.evaluate((h) => { Sistema.llego = async () => true; Sistema.envia = async () => { throw new Function(`return ${h}`)(); }; const f = Sistema.solicitud(); f.elements.uso.value = 'Sembrar'; f.requestSubmit(); }, hace);
    for (const [que, hace] of [['se cortó la conexión', "new TypeError('Failed to fetch')"], ['sinRespuesta', "Object.assign(new Error('x'), { sinRespuesta: true })"], ['504', "Object.assign(new Error('x'), { respuesta: 504 })"], ['HTTP 502 del envío del estándar', "new Error('HTTP 502')"]]) {
      await falla(hace); await p.getByText('Solicitud recibida').waitFor({ timeout: 4000 }).catch(() => {}); ver(`Envío en duda (${que}): revisa si llegó antes de pedir otro`, await p.getByText('Solicitud recibida').isVisible());
    }
    await falla("Object.assign(new Error('HTTP 422'), { errores: [{ mensaje: 'Ya no hay palas.' }] })"); await p.waitForTimeout(1400); ver('Un rechazo del servidor se dice con sus palabras, sin revisar', /Ya no hay palas/.test(await texto(p, '[data-estado-envio]')));
    await p.evaluate(() => { AVISOS.configuracion.revisaMs = 300; Sistema.llego = () => new Promise(() => {}); Sistema.envia = async () => { throw new Error('plazo'); }; const f = Sistema.solicitud(); f.elements.uso.value = 'Sembrar'; f.requestSubmit(); });
    await p.getByText('No pudimos revisar').waitFor({ timeout: 4000 }).catch(() => {}); ver('Si la revisión no contesta, no se queda esperando y deja enviar', await p.getByText('No pudimos revisar').isVisible() && !await p.locator('main [type=submit][aria-disabled]').count());
    ver('Consola limpia', !p.errores.length, p.errores.join()); await cierra(p);
    /* La carga falla con el formulario a medias */
    const q = await abre(`${ERR}index.html`); await q.evaluate(() => { window.MARCA = 1; Sistema.solicitud(); }); await q.fill('#uso', 'Sembrar');
    const carga = (x) => q.evaluate((e) => { window.VECES = 0; window.CARGA = AVISOS.cargando(async () => { if (VECES++ < 1) throw Object.assign(new Error('x'), e); return 'datos'; }).then((d) => { window.DIO = d; }); }, x);
    const sigue = async () => { await q.waitForFunction(() => window.DIO === 'datos', null, { timeout: 3000 }).catch(() => {}); return q.evaluate(() => { const r = window.MARCA === 1 && window.DIO === 'datos' && document.getElementById('uso')?.value === 'Sembrar' && document.activeElement.id === 'uso' && !document.querySelector('.sis'); window.DIO = null; return r; }); };
    await carga({ sinRespuesta: true }); await q.getByText('Revisa tu internet').waitFor(); await q.context().setOffline(true); await q.waitForTimeout(50); await q.context().setOffline(false); ver('Al volver el internet con algo a medias, carga sin recargar ni borrar lo escrito', await sigue());
    await q.focus('#uso'); await carga({ respuesta: 500 }); await q.click('text=Intentar de nuevo'); ver('«Intentar de nuevo» con algo a medias tampoco lo borra', await sigue());
    await q.evaluate(() => { AVISOS.configuracion.tardaMs = 50; let n = 0; AVISOS.cargando(() => (n++ ? Promise.resolve('datos') : new Promise(() => {}))).then((d) => { window.DIO = d; }); }); await q.getByText('Está tardando').waitFor(); await q.click('text=Intentar de nuevo'); ver('Si está tardando, tampoco', await sigue());
    ver('Una carga nueva libera a la que esperaba', await q.evaluate(async () => { const a = AVISOS.cargando(async () => { throw Object.assign(new Error('x'), { respuesta: 500 }); }).catch((e) => e.avisado); await new Promise((ya) => setTimeout(ya, 50)); const b = await AVISOS.cargando(async () => 2); return await a === true && b === 2; }));
    ver('Dos cargas a la vez entregan las dos', await q.evaluate(async () => (await Promise.all([1, 2].map((x) => AVISOS.cargando(async () => x)))).join()) === '1,2');
    await q.evaluate(() => { AVISOS.enviado(); AVISOS.cargando(async () => { throw Object.assign(new Error('x'), { respuesta: 500 }); }).catch(() => {}); }); await Promise.all([q.waitForEvent('load'), q.click('text=Intentar de nuevo')]); ver('Sin nada a medias, sí recarga', await q.evaluate(() => window.MARCA === undefined));
    /* Lo escrito en una ventana */
    await q.evaluate(() => { const d = document.createElement('dialog'); d.innerHTML = '<form><label>Motivo <input id="motivo"></label></form>'; document.body.append(d); d.showModal(); }); const antes = await q.evaluate(() => AVISOS.hayAlgoAMedias()); await q.fill('#motivo', 'Falta un dato');
    ver('Lo escrito en una ventana abierta está a medias; al cerrarla, ya no', !antes && await q.evaluate(() => AVISOS.hayAlgoAMedias()) && !await q.evaluate(() => { document.querySelector('dialog').close(); return AVISOS.hayAlgoAMedias(); }));
    ver('Con urlVersion y sin version, la comprobación lo dice', await q.evaluate(() => Avisos.comprobar({ ...AVISOS.configuracion, version: '' }).join()).then((t) => t.includes('Falta «version»')));
    await cierra(q);
  },
  async sesion() {
    const p = await abre(`${SES}dentro.html`); await p.waitForFunction(() => SesionSimulada.pedidos.length); await p.waitForTimeout(150);
    ver('Abrir la pantalla cuenta como uso', await p.evaluate(() => SesionSimulada.pedidos.join()) === 'POST sesion');
    const queda = (s, max = false) => p.evaluate(([x, m]) => { SesionSimulada.hasta = Date.now() + x * 1000; SesionSimulada.maximo = m; SESION.prueba(x * 1000, m); }, [s, max]);
    await queda(100); ver('Avisa antes de cerrarse', await p.getByText('Tu sesión está por cerrarse').isVisible()); await p.click('text=Seguir aquí'); await p.waitForTimeout(200); ver('«Seguir aquí» la renueva', await p.evaluate(() => SESION.queda()) > 3500000 && !await p.locator('dialog[open]').count());
    await queda(100, true); await p.click('text=Entendido'); await p.waitForTimeout(1300); ver('A las 12 horas no se alarga ni insiste', !await p.locator('dialog[open]').count() && await p.evaluate(() => SESION.queda()) < 101000);
    /* En otra pestaña se siguió usando */
    await p.evaluate(() => { SesionSimulada.hasta = Date.now() + 3600000; SesionSimulada.maximo = false; SESION.prueba(100000); window.dispatchEvent(new Event('focus')); }); await p.waitForTimeout(100);
    await p.evaluate(() => SESION.pregunta()); ver('Si se usó en otra pestaña, el aviso se quita', !await p.locator('dialog[open]').count());
    await p.fill('#nota', 'Dos palas'); await queda(0); const v = p.locator('.sis-ventana-tapa'); await v.waitFor();
    ver('Con algo a medias tapa la pantalla y pide la contraseña', await p.evaluate(() => document.activeElement.id) === 'sesion-contrasena' && await p.locator('#nota').isHidden() === false);
    for (let i = 0; i < 4; i++) await p.keyboard.press('Escape'); await p.waitForTimeout(100); ver('Esc no la quita ni mueve el cursor', await v.isVisible() && await p.evaluate(() => document.activeElement.id) === 'sesion-contrasena');
    ver('Lo tapado tampoco se imprime', await (async () => { await p.emulateMedia({ media: 'print' }); const r = await p.locator('main').isHidden(); await p.emulateMedia({ media: 'screen' }); return r; })());
    await p.focus('#sesion-contrasena'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); ver('Vacía: dice qué falta', /Escribe tu contraseña/.test(await v.locator('.err').innerText()));
    await p.fill('#sesion-contrasena', 'otra'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ver('No coincide: el error queda junto al campo, también con Intro', /no coincide/.test(await v.locator('.err').innerText()));
    await p.fill('#sesion-contrasena', 'ejemplo'); await p.keyboard.press('Enter'); await v.waitFor({ state: 'detached' }); await p.waitForTimeout(250); ver('Al entrar sigue donde estaba, con lo escrito', await p.inputValue('#nota') === 'Dos palas' && await p.evaluate(() => SESION.queda()) > 3500000 && !await p.locator('#sesion-contrasena').count());
    await p.evaluate(() => { SesionSimulada.cuenta = 'zutano@ejemplo.local'; }); await p.evaluate(() => SESION.pregunta()); ver('Si en otra pestaña entró otra persona, se tapa y pide la cuenta de antes', /fulana@ejemplo\.local/.test(await v.innerText()));
    ver('Consola limpia', !p.errores.length, p.errores.join()); await cierra(p);
    const q = await abre(`${SES}dentro.html?folio=1#nota`); await q.waitForTimeout(250); await q.evaluate(() => { SesionSimulada.hasta = 0; SESION.prueba(0); }); await q.waitForURL(/index\.html\?aviso=sesion/); const d = new URL(q.url());
    ver('Sin nada a medias va a la entrada, que dice por qué y sabe regresar', d.searchParams.get('volver') === '/acceso/ejemplo/dentro.html?folio=1#nota' && await q.getByText('Tu sesión terminó').isVisible(), q.url()); await cierra(q);
    const s = await abre(`${SES}dentro-usted.html`); await s.waitForTimeout(250); await s.fill('#nota', 'x'); await s.evaluate(() => { SesionSimulada.hasta = 0; SESION.prueba(0); }); ver('La CURP va casi toda tapada', /PEGJ•{12}09/.test(await texto(s, '.sis-ventana'))); await cierra(s);
  },
  async sinrespuesta() { // la primera petición de la sesión falla
    const guion = () => { window.FALLA = true; Object.defineProperty(window, 'SesionSimulada', { configurable: true, set(v) { const c = window.ACCESO_CONFIG; c.sesion = { ...c.sesion, reintentaSegundos: 0.5 }; Object.defineProperty(window, 'SesionSimulada', { value: v, writable: true }); let real; Object.defineProperty(c, 'servidor', { configurable: true, enumerable: true, set(f) { real = f; }, get: () => (...a) => (window.FALLA && a[0] === 'sesion' ? Promise.reject(new TypeError('sin red')) : real(...a)) }); } }); };
    const p = await abre(`${SES}dentro.html`, { guion }); await p.waitForTimeout(300); ver('Sin la primera respuesta todavía no sabe cuánto queda', await p.evaluate(() => SESION.queda()) < 0);
    await p.evaluate(() => { window.FALLA = false; }); await p.waitForFunction(() => SESION.queda() > 3500000, null, { timeout: 4000 }).catch(() => {}); ver('La repite sola hasta saberlo, y cuenta como uso', await p.evaluate(() => SESION.queda() > 3500000 && SesionSimulada.pedidos[0] === 'POST sesion')); await cierra(p);
    const q = await abre(`${SES}dentro.html`, { guion }); await q.fill('#nota', 'Dos palas'); await q.evaluate(() => { SesionSimulada.hasta = 0; SESION.termina(); }); const v = q.locator('.sis-ventana-tapa'); await v.waitFor({ timeout: 2000 }).catch(() => {});
    ver('Si termina sin saber de quién era, no se sale: pide cuenta y contraseña', await v.isVisible() && await q.evaluate(() => document.activeElement.id) === 'sesion-cuenta');
    if (existsSync(AXE)) { await q.addScriptTag({ path: AXE }); ver('Esa ventana pasa axe', await q.evaluate(async () => (await axe.run(document.querySelector('.sis-ventana'))).violations.length) === 0); }
    await q.keyboard.press('Enter'); await q.waitForTimeout(100); ver('Vacía: el cursor va al primer campo con error', await q.evaluate(() => document.activeElement.id) === 'sesion-cuenta' && await v.locator('.err:visible').count() === 2 && !await v.locator('.resumen-errores').count());
    await q.evaluate(() => { window.FALLA = false; }); await q.fill('#sesion-cuenta', 'fulana@ejemplo.local'); await q.fill('#sesion-contrasena', 'ejemplo'); await q.keyboard.press('Enter'); await v.waitFor({ state: 'detached', timeout: 3000 }).catch(() => {}); await q.waitForTimeout(300);
    ver('Al entrar, lo escrito sigue ahí', await q.url().includes('dentro.html') && await q.inputValue('#nota') === 'Dos palas' && await q.evaluate(() => SESION.queda()) > 3500000, q.url());
    ver('Consola limpia', !q.errores.length, q.errores.join()); await cierra(q);
    const w = await abre(`${SES}dentro.html`); await w.waitForTimeout(250); await w.evaluate(() => { const d = document.createElement('dialog'); d.innerHTML = '<label>Motivo <input id="motivo"></label>'; document.body.append(d); d.showModal(); }); await w.fill('#motivo', 'Falta un dato'); await w.evaluate(() => { SesionSimulada.hasta = 0; SESION.prueba(0); });
    await w.locator('.sis-ventana-tapa').waitFor({ timeout: 3000 }).catch(() => {}); await w.fill('#sesion-contrasena', 'ejemplo').catch(() => {}); await w.keyboard.press('Enter'); await w.waitForTimeout(500); ver('Un motivo escrito en una ventana no se pierde al terminar la sesión', w.url().includes('dentro.html') && await w.locator('#motivo').isVisible() && await w.inputValue('#motivo') === 'Falta un dato', w.url()); await cierra(w);
  },
  async anchos() {
    const tutea = /\b(tu|tus|tuya|tienes|te|revisa|escribe|usa|pide|actualiza|actualízalo|escribiste|puedes|deja|termina|regresa|intenta|espera|continúa)(?=[\s.,«:;]|$)/gi;
    await Promise.all([[ERR, 'index.html'], [ERR, 'usted.html'], [SES, 'dentro.html'], [SES, 'dentro-usted.html']].map(async ([carpeta, pag]) => {
      const r = await recorre(pathToFileURL(resolve(RAIZ, carpeta, pag)).href, nav); ver(`${pag}: el menú abre las ${r.vistas} paradas`, !r.problemas.length && r.vistas > 0, r.problemas.join(' | '));
      await Promise.all([320, 390, 768, 1280].map(async (ancho) => {
        const p = await abre(carpeta + pag, { conMenu: true, ancho, cambia: (t) => t.replace('MenuPruebas.iniciar(conf);', 'MenuPruebas.iniciar(conf); window.CONF = conf;') }); if (existsSync(AXE)) await p.addScriptTag({ path: AXE });
        const malas = []; let todo = '';
        for (const c of await p.evaluate(() => CONF.casos.map((x) => ({ pantalla: x.pantalla, caso: x.clave })))) {
          await p.evaluate(async (x) => { await CONF.abrir(x); }, c); await p.waitForTimeout(/lleg|sabe|coincide/.test(c.caso) ? 1400 : 150);
          const v = await p.evaluate(async () => { const zona = document.querySelector('.sis-ventana[open]') || document.getElementById('contenido');
            return { texto: zona.innerText, sobra: document.documentElement.scrollWidth - innerWidth, chicos: [...zona.querySelectorAll('.btn, .control, .btn-icono')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.className),
              axe: window.axe ? (await axe.run({ include: [zona], exclude: [['[data-menu-de-pruebas]'], ['iframe']] })).violations.map((x) => `${x.id}: ${x.nodes[0].target}`) : [] }; });
          todo += ` ${v.texto}`; if (!v.texto && !/fija|direccion/.test(c.caso)) malas.push(`${c.caso}: vacía`); if (v.sobra > 0 || v.chicos.length || v.axe.length) malas.push(`${c.caso}: ${JSON.stringify({ ...v, texto: '' })}`);
        }
        ver(`${pag} a ${ancho} px: sin desborde, 44 px y axe${existsSync(AXE) ? '' : ' (axe no está)'}`, !malas.length && !p.errores.length, [...malas, ...p.errores].join(' | '));
        if (ancho === 1280 && /usted/.test(pag)) { const t = todo.match(tutea); ver(`${pag}: ningún texto tutea`, !t, String(t)); }
        await cierra(p);
      }));
    }));
  }
};
const pedidas = process.argv.slice(2);
await Promise.all(Object.entries(PARTES).filter(([k]) => !pedidas.length || pedidas.includes(k)).map(([k, f]) => f().catch((e) => ver(`${k}: la prueba se detuvo`, false, e.stack.split('\n').slice(0, 4).join(' ')))));
await nav.close();
console.log(`\n${mal ? 'FALLA' : 'CORRECTO'} · ${n} comprobaciones, ${mal} con falla`); process.exit(mal ? 1 : 0);
