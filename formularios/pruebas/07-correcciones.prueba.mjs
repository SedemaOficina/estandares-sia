/* =========================================================
   07-correcciones.prueba.mjs · Correcciones de la versión 1.1

   Las fallas que encontró un proyecto real, una por prueba, sobre
   pruebas/paginas/correcciones.html: condiciones encadenadas (P52),
   mínimo que depende de otra respuesta y paso decimal (P61, P40), la
   cruzada que se repite al cambiar el otro dato (P44), el dato calculado
   (data-auxiliar), «Mostrar contraseña» (P42), la lista con búsqueda con
   el catálogo {filas} (P37), el archivo obligatorio sin aria-required en
   su botón y en singular (P47, P39), los errores del servidor junto a su
   campo (P41) y la opción deshabilitada de la lista (P56). De la segunda
   tanda, sobre las plantillas: la ayuda de bloque con los datos hermanos en
   una fila (S2-1, S2-3) y el Sí/No en línea (S2-2). De 1.6.4: la acomodación
   de la página es de quien arma; sólo el orden del teclado es fijo (FRM-13).
   De 1.7.0, sobre pruebas/paginas/correcciones-17.html: mayúsculas, enteros
   y miles al escribir, unidad antes del número con el foco en el grupo,
   pestañas anidadas, catálogo que llega después, condiciones de repetibles
   en el servidor y comprobar-formulario --apps-script. De 1.8.0, sobre
   pruebas/paginas/correcciones-18.html: el campo que no cabe se ensancha,
   el texto largo crece hasta su tope, «Se subirá al enviar», el icono del
   botón con «Enviando…», cambios sin guardar, aviso «trabajando» y «Ordenar por».
   De 1.9.0 (bloque A), sobre pruebas/paginas/correcciones-19.html: lo
   pegado se limpia antes del largo, PDF con contraseña, combo libre con
   formato, varios botones de envío y rechazo con mensaje y enlace.
   ========================================================= */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { sirve, abreNavegador, abrePagina, abrePlantilla, PERFILES, PAGINAS, RAIZ, copiaCarpeta, pngRuido, jpegConExif, nuevaPagina, llenaSolicitud, continuar } from './ayudas.mjs';

let servidor, navegador;
test.before(async () => { servidor = await sirve(); navegador = await abreNavegador(); });
test.after(async () => { await navegador.close(); await servidor.cierra(); });

const RUTA = 'pruebas/paginas/correcciones.html';
const abre = () => abrePagina(navegador, servidor.url, RUTA, { contexto: PERFILES.escritorio.contexto });
const error = (p, campo) => p.locator(`[data-campo="${campo}"] .err`).textContent().then((t) => t.trim());

test('condiciones encadenadas: lo que dependía de una pregunta oculta también se oculta (P52)', async () => {
  const p = await abre();
  await p.check('input[name="tiene"][value="si"]');
  await p.selectOption('#tipo', 'poda');
  assert.ok(await p.locator('[data-campo="anios"]').isVisible(), 'con «Sí» y «Poda» se pide la experiencia');
  await p.check('input[name="tiene"][value="no"]');
  assert.ok(await p.locator('[data-campo="tipo"]').isHidden(), 'con «No» se oculta el tipo');
  assert.ok(await p.locator('[data-campo="anios"]').isHidden(), 'y también lo que dependía del tipo, aunque el tipo siga en «Poda»');
  assert.equal(await p.locator('.opcion-fila:has(input:disabled)').evaluate((el) => getComputedStyle(el).cursor), 'not-allowed', 'la opción deshabilitada de la lista se ve deshabilitada (P56)');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('mínimo según otra respuesta y paso decimal, en el navegador (P61, P40)', async () => {
  const p = await abre();
  await p.check('input[name="tiene"][value="si"]');
  await p.selectOption('#tipo', 'poda');
  await p.selectOption('#nivel', 'avanzado');
  await p.fill('#anios', '3'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'anios'), /mínimo es 5/, 'avanzado: el mínimo es 5');
  await p.selectOption('#nivel', 'basico');
  assert.equal(await error(p, 'anios'), '', 'al cambiar el nivel, el mínimo se recalcula y el error se va');
  await p.fill('#anios', '2.3'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'anios'), /múltiplos de 0.5/, 'el paso de 0.5 rechaza 2.3');
  await p.fill('#anios', '2.5'); await p.keyboard.press('Tab');
  assert.equal(await error(p, 'anios'), '', 'y acepta 2.5');
  await p.context().close();
});

test('la cruzada CURP–fecha se repite al cambiar la fecha (P44)', async () => {
  const p = await abre();
  await p.fill('#curp', 'PUEF900515HDFRJL04'); await p.keyboard.press('Tab');
  await p.fill('#nacimiento', '1990-05-15'); await p.keyboard.press('Tab');
  assert.equal(await error(p, 'curp'), '', 'CURP y fecha coinciden');
  await p.fill('#nacimiento', '1991-01-01'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'curp'), /no coincide/, 'al salir de la fecha, la CURP se vuelve a revisar');
  await p.context().close();
});

test('dato calculado por la página: cuenta en condiciones y no se envía', async () => {
  const p = await abre();
  assert.ok(await p.locator('#aviso-materno').isVisible(), 'sin apellido materno, el aviso se ve');
  await p.fill('#materno', 'Cual');
  assert.ok(await p.locator('#aviso-materno').isHidden(), 'con apellido materno, el dato calculado apaga el aviso');
  await p.context().close();
});

test('«Mostrar contraseña» es una casilla debajo del campo, una para los campos seguidos, y se vuelve a tapar al enviar (P42, P73, 1.10.0)', async () => {
  const p = await abre();
  const ver = p.getByRole('checkbox', { name: 'Mostrar contraseña' });
  assert.equal(await ver.count(), 1, 'una sola casilla para la contraseña y su confirmación');
  const debajo = await p.evaluate(() => { const c = document.getElementById('clave2').getBoundingClientRect(); const b = document.querySelector('.contrasena-mostrar').getBoundingClientRect(); return { debajo: b.top >= c.bottom, alto: b.height }; });
  assert.ok(debajo.debajo, 'la casilla no va encima del campo');
  assert.ok(debajo.alto >= 44, `se toca con el dedo: ${debajo.alto} px`);
  assert.equal(await ver.getAttribute('name'), null, 'no es un dato del formulario');
  await p.fill('#clave', 'una frase larga');
  await ver.focus();
  await p.keyboard.press('Space');
  assert.equal(await p.getAttribute('#clave', 'type'), 'text', 'se ve lo escrito');
  assert.equal(await p.getAttribute('#clave2', 'type'), 'text', 'y su confirmación');
  assert.equal(await p.inputValue('#clave'), 'una frase larga', 'sin perder lo escrito');
  await ver.uncheck();
  assert.equal(await p.getAttribute('#clave', 'type'), 'password', 'y se vuelve a tapar');
  await ver.check();
  await p.click('[data-accion="enviar"]');
  assert.equal(await p.getAttribute('#clave', 'type'), 'password', 'al enviar, la contraseña vuelve a taparse');
  assert.equal(await ver.isChecked(), false);
  await p.context().close();
});

test('«Mostrar contraseña» se esconde con sus campos, y una contraseña es sensible tapada o a la vista (1.10.0)', async () => {
  const p = await abre();
  const r = await p.evaluate(() => {
    const campo = (n, si) => `<div class="campo" data-campo="${n}" data-uso="Prueba." data-si="${si}"><label class="etiqueta" for="x-${n}">${n}</label><input class="control" id="x-${n}" name="${n}" type="password"></div>`;
    document.querySelector('main').insertAdjacentHTML('beforeend', `<form id="depende" action="#" data-formkit="manual"><div class="campo" data-campo="tipo" data-uso="Prueba."><label class="etiqueta" for="x-tipo">Tipo</label><select class="control" id="x-tipo" name="tipo"><option value="no">No</option><option value="una">Una</option><option value="dos">Dos</option></select></div>${campo('nueva', 'tipo=una|dos')}${campo('repite', 'tipo=dos')}</form>`);
    const f = document.getElementById('depende'); const i = FormKit.iniciar(f, {}); const ver = f.querySelector('.contrasena-mostrar');
    const con = (v) => { f.elements.tipo.value = v; f.elements.tipo.dispatchEvent(new Event('change', { bubbles: true })); return ver.offsetParent !== null; };
    const sensible = () => i.inventario().find((x) => x.campo === 'nueva').sensible;
    const vistas = [ver.offsetParent !== null, con('una'), con('dos')]; const tapada = sensible();
    ver.querySelector('input').click();
    return { cuantas: f.querySelectorAll('.contrasena-mostrar').length, vistas, tapada, tipo: f.elements.nueva.type, destapada: sensible(), despues: con('no') };
  });
  assert.deepEqual(r, { cuantas: 1, vistas: [false, true, true], tapada: true, tipo: 'text', destapada: true, despues: false });
  await p.context().close();
});

test('una contraseña sin la casilla del estándar también es sensible si se destapa (1.10.1)', async () => {
  const p = await abre();
  const r = await p.evaluate(() => {
    document.querySelector('main').insertAdjacentHTML('beforeend', '<form id="propia" action="#" data-formkit="manual"><div class="campo" data-campo="nueva" data-uso="Prueba." data-sin-mostrar><label class="etiqueta" for="y-nueva">Nueva</label><input class="control" id="y-nueva" name="nueva" type="password"></div></form>');
    const f = document.getElementById('propia'); const i = FormKit.iniciar(f, {}); f.elements.nueva.type = 'text';
    return [f.querySelectorAll('.contrasena-mostrar').length, i.inventario()[0].sensible];
  });
  assert.deepEqual(r, [0, true]);
  await p.context().close();
});

test('el código que llega por correo son 6 números, también con espacios o guion (1.10.0)', async () => {
  const p = await abre();
  const r = await p.evaluate(() => { const f = FormKit.config.formatos['codigo-correo']; return ['482913', '482 913', '482-913', '48291', '48291a'].map((v) => f.valida(f.normaliza(v)) === ''); });
  assert.deepEqual(r, [true, true, true, false, false]);
  await p.context().close();
});

test('lista con búsqueda con el catálogo {filas}, archivo obligatorio y textos en singular (P37, P47, P39)', async () => {
  const p = await abre();
  await p.click('#especie'); await p.type('#especie', 'jac');
  assert.ok(await p.locator('.combo-lista li', { hasText: 'Jacaranda' }).isVisible(), 'el catálogo {filas} carga');
  assert.equal(await p.locator('[data-campo="retrato"] .zona-carga').getAttribute('aria-required'), null, 'el botón de la zona de carga no lleva aria-required');
  const limite = (await p.locator('[data-campo="retrato"] [data-limite-texto]').textContent()).trim();
  assert.match(limite, /Un archivo de hasta/, `en singular: ${limite}`);
  assert.match(limite, /JPEG, PNG/, 'JPEG una sola vez');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('los errores que devuelve el servidor se pintan junto a su campo y en el resumen (P41)', async () => {
  const p = await abre();
  await p.fill('#curp', 'PUEF900515HDFRJL04');
  await p.fill('#nacimiento', '1990-05-15');
  await p.fill('#materno', 'Cual');
  await p.setInputFiles('[data-campo="retrato"] input[type="file"]:not([data-entrada-camara])', [{ name: 'retrato.png', mimeType: 'image/png', buffer: pngRuido(400, 300) }]);
  await p.waitForTimeout(900);
  await p.evaluate(() => { window.__rechazo = [{ campo: 'curp', mensaje: 'Ya hay una cuenta con esta CURP.' }]; });
  await p.click('[data-accion="enviar"]'); await p.waitForTimeout(400);
  assert.match(await error(p, 'curp'), /Ya hay una cuenta con esta CURP/, 'el error va junto a la CURP');
  assert.ok(await p.locator('.resumen-errores').isVisible(), 'y en el resumen');
  const enviado = await p.evaluate(() => window.__payload.datos);
  assert.equal(Object.hasOwn(enviado, 'sin_materno'), false, 'el dato calculado no viaja');
  await p.evaluate(() => FormKit.marcaError('materno', 'Revisa el apellido.'));
  assert.match(await error(p, 'materno'), /Revisa el apellido/, 'FormKit.marcaError marca un campo desde fuera');
  await p.context().close();
});

test('la CURP se compara con el nombre y los apellidos, y se revisa de nuevo al cambiarlos (P43)', async () => {
  const p = await abrePagina(navegador, servidor.url, PAGINAS['una-pagina'], { contexto: PERFILES.escritorio.contexto });
  await p.fill('#nombre', 'Fulano'); await p.fill('#apellido_paterno', 'Prueba');
  await p.fill('#curp', 'PUEF900515HDFRJL04'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'curp'), /segundo apellido/, 'sin segundo apellido escrito, esta CURP (E en la posición 3) no corresponde');
  await p.fill('#apellido_materno', 'Ejemplo'); await p.keyboard.press('Tab');
  assert.equal(await error(p, 'curp'), '', 'al escribir el segundo apellido, el error se va');
  await p.fill('#nombre', 'Pedro'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'curp'), /no corresponde/, 'al cambiar el nombre, la CURP se vuelve a revisar');
  await p.fill('#nombre', 'Fulano'); await p.keyboard.press('Tab');
  assert.equal(await error(p, 'curp'), '', 'y al corregirlo, se libera');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

/* ----- Segunda tanda: estilo de «Crea tu cuenta» ----- */

test('ayuda de bloque: se dice una vez y cada campo de su sección la lee (S2-1), con los datos hermanos en una fila (S2-3)', async () => {
  const p = await abrePagina(navegador, servidor.url, PAGINAS['una-pagina'], { contexto: PERFILES.escritorio.contexto });
  const id = await p.getAttribute('.ayuda-bloque', 'id');
  assert.ok(id, 'el núcleo le da un id');
  const describe = async (c) => (await p.getAttribute(`#${c}`, 'aria-describedby')).split(' ');
  for (const c of ['nombre', 'apellido_paterno', 'apellido_materno', 'curp', 'nacimiento']) assert.ok((await describe(c)).includes(id), `«${c}» la lee`);
  const materno = await describe('apellido_materno');
  assert.equal(materno[0], id, 'la de bloque va antes de la propia');
  assert.equal(materno.length, 3, 'de bloque, propia y error');
  assert.ok(!(await describe('correo')).includes(id), 'fuera de su contenedor no aplica');
  const arriba = await p.locator('#nombre, #apellido_paterno, #apellido_materno').evaluateAll((cs) => cs.map((c) => Math.round(c.getBoundingClientRect().top)));
  assert.equal(new Set(arriba).size, 1, `nombre y apellidos en un renglón, alineados aunque sólo uno lleve ayuda: ${arriba}`);
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('Sí/No en línea: una columna por opción en escritorio y una por renglón en teléfono (S2-2)', async () => {
  for (const [perfil, enLinea] of [[PERFILES.escritorio, true], [PERFILES.movil, false]]) {
    const p = await abrePlantilla(navegador, servidor.url, { contexto: perfil.contexto });
    const cajas = await p.locator('[data-campo="urgente"] .opcion-fila').evaluateAll((ls) => ls.map((l) => { const r = l.getBoundingClientRect(); return { arriba: Math.round(r.top), alto: Math.round(r.height) }; }));
    assert.equal(cajas.length, 2);
    assert.equal(cajas[0].arriba === cajas[1].arriba, enLinea, `${perfil.nombre}: ${JSON.stringify(cajas)}`);
    assert.ok(cajas.every((c) => c.alto >= 44), `${perfil.nombre}: cada opción mide 44 px o más`);
    await p.check('input[name="urgente"][value="no"]');
    assert.ok(await p.isChecked('input[name="urgente"][value="no"]'), 'se elige como cualquier radio');
    await p.context().close();
  }
});

/* ----- Versión 1.2.0: P65, P66, P67 y P70, sobre las muestras de la guía ----- */

const abreGuia = (perfil = PERFILES.escritorio) => abrePagina(navegador, servidor.url, PAGINAS.guia, { contexto: perfil.contexto });

test('respuestas frecuentes fijas: el chip agrega su texto al texto largo y no guarda nada (P65)', async () => {
  const p = await abreGuia();
  const chips = p.locator('#m-chips [data-chip-fijo]');
  assert.equal(await chips.count(), 5, 'la lista fija se ve siempre');
  await chips.filter({ hasText: 'No se lee completo' }).click();
  assert.equal(await p.inputValue('#m_observacion'), 'No se lee completo.');
  await chips.filter({ hasText: 'Falta una página' }).click();
  assert.equal(await p.inputValue('#m_observacion'), 'No se lee completo. Falta una página.', 'el segundo se agrega al final');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'm_observacion', 'el foco queda en el texto para completarlo');
  assert.equal(await p.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('m_observacion')).length), 0, 'no guarda nada en el dispositivo');
  await p.context().close();
});

test('tabla: el rayado cuenta sólo las filas visibles y la fila oculta no se ve; en teléfono, sin rótulo de acciones (P66)', async () => {
  const p = await abreGuia();
  const fondo = (folio) => p.locator(`#m-tabla tr[data-folio="${folio}"]`).evaluate((tr) => getComputedStyle(tr).backgroundColor);
  const sinFondo = 'rgba(0, 0, 0, 0)';
  assert.equal(await fondo('EJ-001'), sinFondo, '1.ª visible, sin fondo');
  assert.notEqual(await fondo('EJ-002'), sinFondo, '2.ª visible (después de la oculta), con fondo');
  assert.equal(await fondo('EJ-003'), sinFondo, '3.ª visible, sin fondo');
  await p.context().close();
  const t = await abreGuia(PERFILES.movil);
  assert.ok(await t.locator('#m-tabla tr[data-folio="EJ-004"]').isHidden(), 'la fila filtrada con hidden no se ve en teléfono');
  const rotulo = await t.locator('#m-tabla tr[data-folio="EJ-001"] td').last().evaluate((td) => getComputedStyle(td, '::before').display);
  assert.equal(rotulo, 'none', 'la columna de acciones no muestra su rótulo');
  const otro = await t.locator('#m-tabla tr[data-folio="EJ-001"] td').first().evaluate((td) => getComputedStyle(td, '::before').display);
  assert.notEqual(otro, 'none', 'las demás columnas sí');
  await t.context().close();
});

test('visor: todas las hojas del PDF, contador, acercar e imagen; en teléfono, pantalla completa que vuelve al botón (P67)', async () => {
  const p = await abreGuia();
  await p.click('#m-visor [data-visor-url$=".pdf"]');
  await p.waitForFunction(() => document.querySelectorAll('#m-visor canvas').length === 2, null, { timeout: 15000 });
  const d = p.locator('#m-visor [data-visor]');
  assert.equal(await d.evaluate((x) => x.open && !x.matches(':modal')), true, 'en computadora queda abierto junto a la revisión, sin ser modal');
  assert.equal((await p.locator('#m-visor [data-visor-pagina]').textContent()).trim(), 'Hoja 1 de 2');
  assert.equal(await p.locator('#m-visor canvas').first().getAttribute('aria-label'), 'Hoja 1 de 2', 'cada hoja tiene nombre');
  await p.click('#m-visor [data-visor-accion="acercar"]');
  await p.waitForFunction(() => document.querySelector('#m-visor [data-visor-hojas]').dataset.zoom === '125');
  assert.equal((await p.locator('#m-visor [data-visor-zoom]').textContent()).trim(), '125 %');
  await p.click('#m-visor [data-visor-url$=".png"]');
  await p.waitForSelector('#m-visor img.visor-imagen');
  assert.equal(await p.locator('#m-visor canvas').count(), 0, 'la imagen reemplaza al PDF');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();

  const t = await abreGuia(PERFILES.movil);
  const boton = t.locator('#m-visor [data-visor-url$=".pdf"]');
  await boton.click();
  assert.equal(await t.locator('#m-visor [data-visor]').evaluate((x) => x.matches(':modal')), true, 'en teléfono es un diálogo a pantalla completa');
  await t.keyboard.press('Escape');
  assert.equal(await t.locator('#m-visor [data-visor]').evaluate((x) => x.open), false, 'Escape lo cierra');
  assert.equal(await boton.evaluate((b) => b === document.activeElement), true, 'el foco vuelve a «Ver documento»');
  await t.context().close();
});

test('fecha día/mes/año: escritura guiada, edad y validación, sin calendario (P70)', async () => {
  const p = await abreGuia();
  await p.click('#b_fn_fecha');
  await p.keyboard.type('2371985');
  assert.equal(await p.inputValue('#b_fn_fecha'), '23/07/1985', 'pasa sola al mes y al año');
  await p.keyboard.press('Tab');
  assert.match(await p.inputValue('#b_fn_edad'), /^\d+$/, 'la edad se calcula');
  assert.equal(await error(p, 'b_fn_fecha'), '', 'una fecha real pasa');
  await p.fill('#b_fn_fecha', '31/02/1990'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'b_fn_fecha'), /fecha real/, 'el 31 de febrero no existe');
  await p.fill('#b_fn_fecha', '01/01/2099'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'b_fn_fecha'), /posterior a hoy/, 'no acepta fechas futuras');
  assert.equal(await p.inputValue('#b_fn_edad'), '', 'con una fecha futura, la edad queda vacía');
  await p.context().close();
});

/* ----- Versión 1.2.1: P71, P72 y P73 ----- */

test('archivos: con el máximo cargado se oculta «Elegir archivo», el listo se ve en verde y vuelve al quitarlo (P71)', async () => {
  const p = await abre();
  const zona = p.locator('[data-campo="retrato"] .zona-carga');
  assert.ok(await zona.isVisible(), 'al principio se ofrece «Elegir archivo»');
  assert.match((await p.locator('[data-campo="retrato"] [data-limite-texto]').textContent()).trim(), /^Formatos admitidos: JPEG, PNG\. Un archivo de hasta/);
  await p.setInputFiles('[data-campo="retrato"] input[type="file"]:not([data-entrada-camara])', [{ name: 'retrato.png', mimeType: 'image/png', buffer: pngRuido(400, 300) }]);
  await p.waitForSelector('[data-campo="retrato"] .arch[data-estado="listo"]');
  assert.ok(await zona.isHidden(), 'con el máximo (1) ya no se ofrece');
  const nota = p.locator('[data-campo="retrato"] .arch-lleno');
  assert.match((await nota.textContent()).trim(), /^Ya agregaste el archivo/, 'y lo que se anuncia también se lee en pantalla (P117)');
  const fondo = await p.locator('[data-campo="retrato"] .arch').evaluate((li) => getComputedStyle(li).backgroundColor);
  assert.equal(fondo, 'rgb(241, 248, 244)', 'el archivo listo se ve en verde (--ok-bg)');
  await p.click('[data-campo="retrato"] .arch-quitar');
  assert.ok(await zona.isVisible(), 'al quitarlo, vuelve');
  assert.ok(await nota.isHidden(), 'y la frase de lleno se va');
  await p.context().close();
});

test('acuse con relleno lateral y una acción para seguir; en la revisión, «Editar» va en el renglón del título de su bloque (P72, C3-01)', async () => {
  const p = await abrePlantilla(navegador, servidor.url, { contexto: PERFILES.movil.contexto });
  const acuse = await p.evaluate(() => { const a = document.querySelector('.tarjeta.acuse'); return { relleno: parseFloat(getComputedStyle(a).paddingLeft), seguir: a.querySelectorAll('.btn-primario').length }; });
  assert.ok(acuse.relleno > 0, `la tarjeta del acuse conserva su relleno lateral: ${acuse.relleno}`);
  assert.equal(acuse.seguir, 1, 'el acuse trae una sola acción principal para seguir');
  const fila = await p.evaluate(() => {
    const s = document.createElement('section'); s.className = 'rev-bloque';
    const c = document.createElement('div'); c.className = 'rev-titulo';
    const h = document.createElement('h3'); h.className = 'rev-rotulo'; h.textContent = 'Evidencia y contacto';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-enlace'; b.textContent = 'Editar';
    c.append(h, b); s.append(c); document.querySelector('main').append(s);
    const r = { h: h.getBoundingClientRect(), b: b.getBoundingClientRect() }; s.remove();
    return { mismoRenglon: Math.abs((r.h.top + r.h.bottom) / 2 - (r.b.top + r.b.bottom) / 2) < 8, aLaDerecha: r.b.left > r.h.right };
  });
  assert.ok(fila.mismoRenglon && fila.aLaDerecha, `«Editar» va a la derecha del título de su bloque: ${JSON.stringify(fila)}`);
  await p.context().close();
});

/* ----- Versión 1.3.1: P87 ----- */

test('tras un envío fallido, el aviso no se oculta con el foco (el botón no salta) y sí al cambiar un dato (P87)', async () => {
  const p = await abre();
  await p.fill('#curp', 'PUEF900515HDFRJL04');
  await p.fill('#nacimiento', '1990-05-15');
  await p.fill('#materno', 'Cual');
  await p.setInputFiles('[data-campo="retrato"] input[type="file"]:not([data-entrada-camara])', [{ name: 'retrato.png', mimeType: 'image/png', buffer: pngRuido(400, 300) }]);
  await p.waitForSelector('[data-campo="retrato"] .arch[data-estado="listo"]');
  await p.evaluate(() => { window.__rechazo = 'red'; });
  await p.click('[data-accion="enviar"]');
  const aviso = p.locator('[data-estado-envio]');
  await aviso.waitFor({ state: 'visible' });
  const antes = await p.locator('[data-accion="enviar"]').evaluate((b) => b.getBoundingClientRect().top + window.scrollY);
  await p.focus('#materno');
  assert.ok(await aviso.isVisible(), 'mover el foco no oculta el aviso');
  assert.equal(await p.locator('[data-accion="enviar"]').evaluate((b) => b.getBoundingClientRect().top + window.scrollY), antes, 'y el botón no se mueve');
  await p.keyboard.type('a');
  assert.ok(await aviso.isHidden(), 'al cambiar un dato, el aviso se oculta');
  await p.context().close();
});

/* ----- Versión 1.3.2: P95, P97 y P98 ----- */

test('un mensaje de formato se cambia a «usted» sólo con FORMKIT_CONFIG.mensajes (P95)', async () => {
  const p = await abre();
  await p.check('input[name="tiene"][value="si"]');
  await p.selectOption('#tipo', 'poda');
  await p.fill('#anios', '2.3'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'anios'), /Use múltiplos de 0\.5\.$/, 'el texto propio del formulario («Use»), no el del estándar («Usa»)');
  await p.context().close();
});

test('grupos de motivos con la misma etiqueta tienen nombres distintos para el lector de pantalla (P97)', async () => {
  const p = await abre();
  const grupos = await p.locator('.chips-fijos').evaluateAll((gs) => gs.map((g) => g.getAttribute('aria-label')));
  assert.equal(new Set(grupos).size, grupos.length, `cada grupo con su nombre: ${grupos.join(' | ')}`);
  assert.ok(grupos.some((g) => /Identificación oficial$/.test(g)) && grupos.some((g) => /Comprobante de domicilio$/.test(g)), 'el nombre lleva el título de su sección');
  await p.context().close();
});

/* ----- Versión 1.3.3: P99, P102, P103 y P104 ----- */

test('la lista con búsqueda no se abre si la página llena el campo sin que la persona esté en él (P99)', async () => {
  const p = await abre();
  await p.focus('#materno');
  await p.evaluate(() => { const c = document.getElementById('especie'); c.value = 'Ahuehuete gigante'; c.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.ok(await p.locator('[data-campo="especie"] .combo-lista').isHidden(), 'al llenarlo la página, la lista sigue cerrada');
  await p.click('#especie'); await p.fill('#especie', ''); await p.type('#especie', 'jac');
  assert.ok(await p.locator('.combo-lista li', { hasText: 'Jacaranda' }).isVisible(), 'al escribir la persona, sí se abre');
  await p.context().close();
});

test('cabecera, contenido y pie empiezan en la misma línea en computadora (P102)', async () => {
  const p = await abrePagina(navegador, servidor.url, PAGINAS['una-pagina'], { contexto: PERFILES.escritorio.contexto });
  const x = await p.evaluate(() => {
    const izq = (el) => el.getBoundingClientRect().left;
    const pag = document.querySelector('.pagina');
    return { cabecera: izq(document.querySelector('.cabecera-int')), contenido: izq(pag) + parseFloat(getComputedStyle(pag).paddingLeft), pie: izq(document.querySelector('.pie-int')) };
  });
  assert.ok(Math.abs(x.cabecera - x.contenido) < 1 && Math.abs(x.pie - x.contenido) < 1, JSON.stringify(x));
  await p.context().close();
});

test('tabla: en computadora la línea llega bajo las acciones y todo va centrado; en teléfono, rótulo | valor en cada renglón (P103, P104)', async () => {
  const p = await abreGuia();
  const ultima = await p.locator('#m-tabla tr[data-folio="EJ-001"] td').last().evaluate((td) => ({ borde: getComputedStyle(td).borderBottomWidth, alto: getComputedStyle(td).verticalAlign }));
  assert.equal(ultima.borde, '1px', 'la última celda también lleva la línea de la fila');
  assert.equal(ultima.alto, 'middle', 'y el contenido va centrado en vertical');
  await p.context().close();
  const t = await abreGuia(PERFILES.movil);
  const celda = await t.locator('#m-tabla tr[data-folio="EJ-003"] td').nth(1).evaluate((td) => {
    const v = td.querySelector(':scope > .tabla-valor').getBoundingClientRect(), c = td.getBoundingClientRect(), pad = parseFloat(getComputedStyle(td).paddingTop);
    return { arriba: Math.round(v.top - c.top - pad), izquierda: Math.round((v.left - c.left) / c.width * 100) };
  });
  assert.equal(celda.arriba, 0, `el valor largo empieza en el renglón de su rótulo, no abajo: ${JSON.stringify(celda)}`);
  assert.ok(celda.izquierda >= 35, `y en la columna del valor: ${JSON.stringify(celda)}`);
  await t.context().close();
});

/* ----- Versión 1.3.4: P110 y P111 ----- */

test('tabla en una página sin formulario, con un encabezado que la página pinta después (P110)', async () => {
  const p = await abrePagina(navegador, servidor.url, 'pruebas/paginas/consulta.html', { contexto: PERFILES.movil.contexto });
  await p.waitForFunction(() => document.querySelector('#grupos td:nth-child(2)').dataset.etiqueta === 'Personas inscritas');
  const celda = p.locator('#grupos tr[data-folio="G-001"] td').nth(1);
  assert.equal(await celda.evaluate((td) => getComputedStyle(td, '::before').content), '"Personas inscritas"', 'en teléfono la celda muestra el encabezado que la página pintó después');
  assert.equal(await p.locator('#grupos tr[data-folio="G-001"] td').first().getAttribute('data-etiqueta'), 'Folio', 'sin formulario, la tabla se inició sola');
  assert.equal(await p.locator('#calculado .tabla-orden').count(), 1, 'la columna que no tenía texto ya se puede ordenar');
  assert.equal(await p.locator('#grupos [data-accion-fila]').first().getAttribute('aria-label'), 'Ver G-001', 'las acciones dicen de qué fila son');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('un formulario que ya arrancó solo no se inicia otra vez: la llamada de la página suma sus opciones (P111)', async () => {
  const p = await abre();
  const r = await p.evaluate(() => {
    const form = document.getElementById('formulario');
    window.__envios = 0;
    const a = FormKit.iniciar(form, { enviar: () => { window.__envios++; return Promise.resolve({ folio: 'X' }); } });
    const b = FormKit.iniciar(form, {});
    return { misma: a === b, botones: form.querySelectorAll('[data-ver-contrasenas]').length };
  });
  assert.ok(r.misma, 'la segunda llamada devuelve la misma instancia');
  assert.equal(r.botones, 1, 'no se duplica la casilla «Mostrar contraseña»');
  await p.fill('#curp', 'PUEF900515HDFRJL04');
  await p.fill('#nacimiento', '1990-05-15');
  await p.fill('#materno', 'Cual');
  await p.setInputFiles('[data-campo="retrato"] input[type="file"]:not([data-entrada-camara])', [{ name: 'retrato.png', mimeType: 'image/png', buffer: pngRuido(400, 300) }]);
  await p.waitForSelector('[data-campo="retrato"] .arch[data-estado="listo"]');
  await p.click('[data-accion="enviar"]');
  await p.waitForFunction(() => window.__envios > 0);
  await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => window.__envios), 1, 'un clic, un envío, con la función que pasó la página');
  await p.context().close();
});

/* ----- Versión 1.4.0: P113 a P118 (avisos, confirmaciones y desenlaces) ----- */

const abreDesenlace = (perfil = PERFILES.escritorio) => abrePagina(navegador, servidor.url, 'pruebas/paginas/desenlace.html', { contexto: perfil.contexto });

test('confirmar con consecuencias y foco en «Volver sin cambios»; el resultado dice qué pasó, a qué hora y quién (P113)', async () => {
  const p = await abreDesenlace();
  await p.click('#rechazar');
  const d = p.locator('dialog[role="alertdialog"][open]');
  await d.waitFor();
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Volver sin cambios', 'el foco inicial va a la salida segura');
  assert.deepEqual(await d.locator('.dialogo-consecuencias li').allTextContents(), ['La persona recibe el motivo por correo.', 'La solicitud pasa a «Rechazada» y ya no se puede editar.'], 'lista las consecuencias');
  assert.ok(await d.locator('.dialogo-irreversible', { hasText: 'No se puede deshacer.' }).isVisible(), 'dice que no se puede deshacer');
  const desc = await d.evaluate((x) => document.getElementById(x.getAttribute('aria-describedby')).textContent);
  assert.match(desc, /Qué pasará:.*correo.*No se puede deshacer/, 'y el lector lo oye como descripción del diálogo');
  assert.equal(await d.locator('[data-r="si"]').textContent(), 'Rechazar solicitud', 'el botón repite el verbo');
  await d.locator('[data-r="si"]').click();
  const res = p.locator('#resultado');
  await res.waitFor();
  assert.equal(await p.evaluate(() => document.activeElement.className), 'resultado-titulo', 'el foco va al título del resultado');
  assert.equal(await res.locator('.resultado-titulo').textContent(), 'Solicitud EJ-2026-000123 rechazada');
  assert.match(await res.locator('.resultado-meta').textContent(), /^Quedó guardado a las \d{2}:\d{2} · Ana Revisora$/, 'hora y quién');
  assert.equal(await res.locator('.resultado-motivo-texto').textContent(), 'La identificación oficial está vencida.', 'el motivo, citado tal cual');
  assert.equal(await res.locator('[data-resultado-acciones] .btn-primario').textContent(), 'Volver a la lista de solicitudes', 'la acción para seguir se conserva');
  assert.ok(await res.evaluate((x) => x.classList.contains('resultado-rechazo')), 'con el tono del rechazo');
  assert.ok(await p.locator('#decision').isHidden(), 'el panel de decisión ya no se ofrece');
  const otroDia = await p.evaluate(() => { const el = document.createElement('section'); document.body.append(el); FormKit.resultado(el, { tono: 'ok', titulo: 'Validada', hora: '2026-01-05T17:30:00Z' }); return el.querySelector('.resultado-meta').textContent; });
  assert.equal(otroDia, 'Quedó guardado el 5 de enero de 2026 a las 11:30', 'si no fue hoy, también dice la fecha, en la hora de la Ciudad');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el botón de peligro es rojo relleno dentro de la confirmación y de contorno fuera de ella (P114)', async () => {
  const p = await abreDesenlace();
  const color = (sel) => p.locator(sel).first().evaluate((b) => { const c = getComputedStyle(b); return [c.backgroundColor, c.color]; });
  assert.deepEqual(await color('#rechazar'), ['rgb(255, 255, 255)', 'rgb(140, 29, 24)'], 'el que abre la confirmación va con contorno');
  await p.click('#rechazar');
  assert.deepEqual(await color('dialog[open] .btn-peligro'), ['rgb(179, 38, 30)', 'rgb(255, 255, 255)'], 'el que hace el daño, relleno rojo con texto blanco');
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'rechazar', 'Escape vuelve sin cambios al botón que abrió');
  await p.context().close();
});

test('avisos con título y el icono de su tono; el que responde a una acción recibe el foco (P115)', async () => {
  const p = await abreDesenlace();
  const leer = () => p.evaluate(() => { const a = document.querySelectorAll('#avisos > .aviso'); const x = a[0]; return { n: a.length, clase: x.className, rol: x.getAttribute('role'), titulo: x.querySelector('.aviso-titulo').textContent, icono: x.querySelector('svg use').getAttribute('href'), foco: document.activeElement === x, texto: x.textContent }; });
  await p.evaluate(() => FormKit.aviso(document.getElementById('avisos'), { tono: 'ok', titulo: 'Nota guardada', texto: 'Sólo la ve el personal.', foco: true }));
  const ok = await leer();
  assert.deepEqual([ok.n, ok.clase, ok.rol, ok.titulo, ok.icono, ok.foco], [1, 'aviso aviso-ok', 'status', 'Nota guardada', '#i-ok', true]);
  assert.equal(ok.texto, 'Nota guardadaSólo la ve el personal.');
  assert.equal(await p.locator('#avisos .aviso-titulo').evaluate((t) => getComputedStyle(t).display), 'block', 'el título va en su propio renglón');
  await p.evaluate(() => FormKit.aviso(document.getElementById('avisos'), { tono: 'bloqueo', titulo: 'No se pudo guardar', texto: 'Intenta de nuevo.' }));
  const bloqueo = await leer();
  assert.deepEqual([bloqueo.n, bloqueo.clase, bloqueo.rol, bloqueo.icono], [1, 'aviso aviso-bloqueo', 'alert', '#i-error'], 'el mismo lugar se vuelve a pintar con otro tono, sin acumular avisos');
  await p.context().close();
});

test('el resumen dice de qué respuesta se trata, no habla de «campos» y tiene su título cuando rechaza el servidor (P116)', async () => {
  const p = await abreDesenlace();
  await p.click('[data-accion="enviar"]');
  const resumen = p.locator('.resumen-errores');
  await resumen.waitFor();
  assert.equal(await resumen.locator('.resumen-errores-titulo').textContent(), 'Para continuar, revisa 2 respuestas.');
  assert.deepEqual(await resumen.locator('a').allTextContents(), ['Identificación oficial: Completa «Observación».', 'Comprobante de domicilio: Completa «Observación».'], 'cada enlace con su contexto, del campo o de su sección');
  assert.doesNotMatch(await resumen.textContent(), /campo/i);
  await p.fill('#obs_ine', 'Legible');
  await p.fill('#obs_dom', 'Folio repetido');
  await p.evaluate(() => FormKit.iniciar(document.getElementById('revision'), { enviar: () => Promise.reject({ errores: [{ campo: 'obs_dom', mensaje: 'Ese comprobante ya se usó en otra solicitud.' }] }) }));
  await p.click('[data-accion="enviar"]');
  await p.waitForFunction(() => /No se pudo enviar/.test((document.querySelector('.resumen-errores-titulo') || {}).textContent || ''));
  assert.equal(await resumen.locator('.resumen-errores-titulo').textContent(), 'No se pudo enviar: revisa 1 respuesta.', 'el rechazo del servidor tiene su propio título');
  assert.deepEqual(await resumen.locator('a').allTextContents(), ['Comprobante de domicilio: Ese comprobante ya se usó en otra solicitud.']);
  await p.context().close();
});

test('lo que se anuncia también se ve: anuncio con su elemento, límite de filas y descarga fallida (P117)', async () => {
  const p = await abreDesenlace();
  await p.evaluate(() => FormKit.anuncia('Enviamos un código nuevo a tu correo.', { visible: document.getElementById('codigo-visible') }));
  assert.equal(await p.locator('#codigo-visible').textContent(), 'Enviamos un código nuevo a tu correo.', 'el texto anunciado queda en pantalla');
  assert.ok(await p.locator('#codigo-visible').isVisible());
  await p.waitForFunction(() => document.querySelector('[data-anuncios]').textContent === 'Enviamos un código nuevo a tu correo.');
  const agregar = p.locator('[data-repetible-agregar]');
  await agregar.click();
  assert.equal(await agregar.getAttribute('aria-disabled'), 'true', 'con el máximo, «Agregar» queda deshabilitado accesible');
  await agregar.click({ force: true }); /* aria-disabled: sigue enfocable y se puede tocar */
  assert.equal((await p.locator('.repetible-limite').textContent()).trim(), 'Como máximo se admiten 2 elementos en «Personas».', 'al tocarlo dice por qué no agrega, en pantalla');
  await p.click('[data-generar="falla"]');
  const av = p.locator('[data-descarga-aviso]');
  await av.waitFor();
  assert.match(await av.textContent(), /No se pudo preparar el archivo\. Intenta de nuevo\./, 'la descarga fallida se dice junto al botón');
  assert.equal(await av.locator('use').getAttribute('href'), '#i-alerta', 'con el icono de su tono');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('etiquetas de estado: cinco familias, cada una con su icono, y FormKit.estado las cambia (P118)', async () => {
  const p = await abreDesenlace();
  const leer = (id) => p.locator(`#${id}`).evaluate((x) => ({ clase: x.className, iconos: x.querySelectorAll('.icono').length, icono: x.querySelector('use').getAttribute('href'), texto: x.textContent, color: getComputedStyle(x).color }));
  assert.deepEqual(await leer('estado-solicitud'), { clase: 'estado estado-proceso', iconos: 1, icono: '#i-reloj', texto: 'En revisión', color: 'rgb(26, 86, 168)' }, 'en marcha: el módulo pone el icono de su familia');
  assert.deepEqual(await leer('estado-expediente'), { clase: 'estado estado-terminado', iconos: 1, icono: '#i-archivo', texto: 'Expediente concluido', color: 'rgb(43, 45, 46)' }, 'terminado: gris, con el archivo');
  await p.evaluate(() => FormKit.estado(document.getElementById('estado-solicitud'), { tono: 'ok', texto: 'Validada', anuncia: true }));
  assert.deepEqual(await leer('estado-solicitud'), { clase: 'estado estado-ok', iconos: 1, icono: '#i-ok', texto: 'Validada', color: 'rgb(20, 80, 50)' }, 'hecho: cambia de familia, de icono y de palabra, sin acumular iconos');
  await p.waitForFunction(() => document.querySelector('[data-anuncios]').textContent === 'Validada');
  const familias = await p.evaluate(() => ['ok', 'atencion', 'proceso', 'rechazo', 'terminado'].map((t) => FormKit.estado(document.createElement('span'), { tono: t, texto: t }).querySelector('use').getAttribute('href')));
  assert.deepEqual(familias, ['#i-ok', '#i-alerta', '#i-reloj', '#i-error', '#i-archivo'], 'cada familia con su icono');
  assert.deepEqual(p.registro, [], 'consola limpia mientras cada etiqueta tiene su familia');
  await p.evaluate(() => { const s = document.createElement('span'); s.className = 'estado'; s.textContent = 'Sin familia'; document.body.append(s); FormKit.estado.inicia(document.body); });
  assert.match(p.registro.join(' '), /le falta su familia/, 'una etiqueta sin familia se avisa en la consola');
  await p.context().close();
});

test('la secuencia «qué sigue» sirve fuera del acuse: en el resultado y en un aviso, sin perder su forma en el acuse (P119)', async () => {
  const p = await abreDesenlace();
  await p.click('#rechazar');
  await p.locator('dialog[open] [data-r="si"]').click();
  const sec = p.locator('#resultado .secuencia');
  await sec.waitFor();
  assert.equal(await p.locator('#resultado .resultado-pasos-titulo').textContent(), 'Qué sigue');
  assert.deepEqual(await sec.locator('li.secuencia-item').allTextContents(), ['La persona recibe el motivo por correo.', 'Si quiere seguir, abre una solicitud nueva.'], 'cada acción en su renglón');
  const forma = await sec.evaluate((ol) => { const li = ol.querySelector('li'); const n = getComputedStyle(li, '::before'); return { numero: n.content, borde: n.borderTopStyle, acuse: getComputedStyle(ol).maxWidth }; });
  assert.deepEqual(forma, { numero: 'counter(sec)', borde: 'solid', acuse: 'none' }, 'el número viene del núcleo, sin cargar el acuse, y fuera del acuse no se limita su ancho');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
  const t = await abrePlantilla(navegador, servidor.url, { contexto: PERFILES.escritorio.contexto });
  const enAcuse = await t.locator('.acuse .secuencia').evaluate((ol) => { const c = getComputedStyle(ol); return { ancho: c.maxWidth !== 'none', filete: c.borderTopStyle }; });
  assert.deepEqual(enAcuse, { ancho: true, filete: 'solid' }, 'en el acuse conserva su ancho y su filete');
  await t.context().close();
});

/* ----- Versión 1.5.0: P145 a P148 (auditoría completa del 18 oct) ----- */

test('en computadora la tabla no parte botones, folios ni fechas, y la columna de acciones toma el ancho de sus botones (P145)', async () => {
  const p = await abrePagina(navegador, servidor.url, 'pruebas/paginas/consulta.html', { contexto: PERFILES.escritorio.contexto });
  const r = await p.evaluate(() => {
    const marco = document.createElement('div'); marco.className = 'tabla-marco'; marco.dataset.tabla = ''; marco.style.maxWidth = '760px';
    marco.innerHTML = '<table class="tabla"><thead><tr><th scope="col">Folio</th><th scope="col">Fecha</th><th scope="col">Observaciones</th><th scope="col"><span class="solo-lector">Acciones</span></th></tr></thead><tbody><tr data-folio="EJ-2026-000123"><td><span class="mono">EJ-2026-000123</span></td><td>10/10/2026</td><td>' + 'Comentario largo de la revisión documental que ocupa mucho espacio en la fila. '.repeat(3) + '</td><td><div class="tabla-acciones"><button type="button" class="btn-enlace" data-accion-fila="revisar">Revisar</button><button type="button" class="btn-enlace" data-accion-fila="abrir">Abrir</button></div></td></tr></tbody></table>';
    document.querySelector('main').append(marco);
    FormKit.tabla.inicia();
    const renglones = (nodo) => { const rg = document.createRange(); rg.selectNodeContents(nodo); /* Renglones distintos: un <span> dentro da su propia caja en el mismo renglón. */ return new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size; };
    const tds = marco.querySelectorAll('td');
    const acc = tds[3];
    return { folio: renglones(tds[0].querySelector('.tabla-valor')), fecha: renglones(tds[1].querySelector('.tabla-valor')), botones: [...acc.querySelectorAll('button')].map(renglones), ajuste: getComputedStyle(tds[0].querySelector('.tabla-valor')).overflowWrap, anchoAcciones: Math.round(acc.getBoundingClientRect().width), anchoBotones: Math.round(acc.querySelector('.tabla-acciones').scrollWidth) };
  });
  assert.deepEqual([r.folio, r.fecha, r.botones], [1, 1, [1, 1]], `folio, fecha y botones en un renglón: ${JSON.stringify(r)}`);
  assert.equal(r.ajuste, 'break-word');
  assert.ok(r.anchoAcciones <= r.anchoBotones + 40, `la columna de acciones mide lo de sus botones: ${JSON.stringify(r)}`);
  await p.context().close();
});

test('el visor dice «Hoja 1 de 2» sólo en su barra, no otra vez debajo de cada hoja (P146)', async () => {
  const p = await abreGuia(PERFILES.movil);
  await p.click('#m-visor [data-visor-url$=".pdf"]');
  await p.waitForFunction(() => document.querySelectorAll('#m-visor canvas').length === 2, null, { timeout: 15000 });
  assert.equal((await p.locator('#m-visor [data-visor-pagina]').textContent()).trim(), 'Hoja 1 de 2', 'el contador de la barra sigue');
  assert.equal(await p.locator('#m-visor [data-visor-hojas]').evaluate((h) => [...h.querySelectorAll('*')].filter((x) => x.children.length === 0 && /Hoja \d+ de \d+/.test(x.textContent)).length), 0, 'ningún texto visible lo repite bajo la hoja');
  assert.equal(await p.locator('#m-visor canvas').first().getAttribute('aria-label'), 'Hoja 1 de 2', 'al lector se lo dice el nombre de la hoja');
  await p.context().close();
});

test('el rótulo de la tabla en teléfono y el de la revisión se ven como en la ficha: gris, peso normal; el dato destaca (P147)', async () => {
  const tel = await abrePagina(navegador, servidor.url, 'pruebas/paginas/consulta.html', { contexto: PERFILES.movil.contexto });
  const tabla = await tel.locator('#grupos tr[data-folio="G-001"] td').first().evaluate((td) => { const r = getComputedStyle(td, '::before'), v = getComputedStyle(td.querySelector('.tabla-valor')); return { rotulo: [r.fontWeight, r.color], dato: v.fontWeight }; });
  assert.deepEqual(tabla, { rotulo: ['400', 'rgb(85, 88, 90)'], dato: '600' });
  await tel.context().close();
  const p = await abrePlantilla(navegador, servidor.url, { contexto: PERFILES.escritorio.contexto });
  const rev = await p.evaluate(() => {
    const d = document.createElement('dl'); d.className = 'rev-datos'; d.innerHTML = '<dt class="rev-dato-etq">Correo</dt><dd class="rev-dato-valor"><span>persona@ejemplo.mx</span></dd>';
    document.querySelector('main').append(d);
    const e = getComputedStyle(d.querySelector('dt')), v = getComputedStyle(d.querySelector('dd'));
    return { rotulo: [e.fontWeight, e.color, e.backgroundColor], dato: v.fontWeight };
  });
  assert.deepEqual(rev, { rotulo: ['400', 'rgb(85, 88, 90)', 'rgb(255, 255, 255)'], dato: '600' }, 'en la revisión, sin el fondo gris del rótulo');
  await p.context().close();
});

test('el borrador no guarda la precarga de la página, empieza con la persona y guarda los archivos con el proveedor de la página (P148)', async () => {
  const p = await abrePagina(navegador, servidor.url, 'pruebas/paginas/borrador.html', { contexto: PERFILES.escritorio.contexto });
  const borrador = () => p.evaluate(() => JSON.parse(localStorage.getItem('prueba-borrador')));
  await p.evaluate(() => window.precarga());
  await p.waitForTimeout(900);
  assert.equal(await borrador(), null, 'lo que la página escribe sola no crea borrador');
  await p.fill('#nombre', 'Grupo de la persona');
  await p.setInputFiles('[data-campo="documento"] input[type="file"]', [{ name: 'comprobante.png', mimeType: 'image/png', buffer: pngRuido(400, 300) }]);
  await p.waitForSelector('[data-campo="documento"] .arch[data-estado="listo"]');
  await p.waitForFunction(() => window.__proveedor.guarda.some(([c, a]) => c === 'documento' && a.includes('comprobante.jpg')));
  await p.waitForFunction(() => sessionStorage.getItem('arch-documento') && JSON.parse(localStorage.getItem('prueba-borrador') || 'null'));
  assert.equal((await borrador()).datos.nombre, 'Grupo de la persona', 'con el primer gesto de la persona, sí');
  assert.equal((await borrador()).datos.documento, undefined, 'el archivo no va al borrador del dispositivo');
  await p.reload();
  await p.waitForSelector('[data-campo="documento"] .arch[data-estado="listo"]');
  assert.equal(await p.inputValue('#nombre'), 'Grupo de la persona', 'al volver, el borrador se recupera');
  assert.equal((await p.locator('[data-campo="documento"] .arch-nombre').textContent()).trim(), 'comprobante.jpg', 'y el archivo vuelve del proveedor, ya como JPG: lo mismo que se envía');
  await p.click('[data-accion="enviar"]');
  await p.waitForFunction(() => window.__proveedor.borra.includes('documento'));
  assert.equal(await borrador(), null, 'al enviar se borra el borrador y se le avisa al proveedor');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el proveedor del borrador recibe la foto sin su ubicación cuando el formulario no la pide (auditoría 1.5.1)', async () => {
  const p = await abrePagina(navegador, servidor.url, 'pruebas/paginas/borrador.html', { contexto: PERFILES.escritorio.contexto });
  const base = Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#2a6'; x.fillRect(0, 0, 400, 300); return c.toDataURL('image/jpeg', 0.5).split(',')[1]; }), 'base64');
  await p.fill('#nombre', 'Con foto');
  await p.setInputFiles('[data-campo="documento"] input[type="file"]', [{ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: jpegConExif(base) }]);
  await p.waitForSelector('[data-campo="documento"] .arch[data-estado="listo"]');
  await p.waitForFunction(() => (JSON.parse(sessionStorage.getItem('arch-documento') || '[]')).some((x) => x.nombre === 'foto.jpg'));
  const guardada = await p.evaluate(() => JSON.parse(sessionStorage.getItem('arch-documento')).find((x) => x.nombre === 'foto.jpg'));
  const bytes = Buffer.from(guardada.datos.split(',')[1], 'base64');
  assert.equal(bytes[0], 0xFF, 'sigue siendo un JPG');
  assert.ok(!bytes.includes(Buffer.from('Exif\0')), 'sin el bloque EXIF con la ubicación');
  await p.context().close();
});

/* ----- Versión 1.4.4: P134 y P135 (revisión de pantallas del 18 oct) ----- */

test('la bajada y la ayuda de bloque ocupan su tarjeta; el límite de 70ch es del texto corrido; una línea de datos no parte sus datos (P134)', async () => {
  const p = await abreDesenlace();
  const r = await p.evaluate(() => {
    const t = document.createElement('section'); t.className = 'tarjeta'; document.querySelector('main').append(t);
    t.innerHTML = '<p class="bajada">Revisa cada documento de la solicitud y marca si cumple con lo que pide la convocatoria de acreditación.</p><p class="ayuda-bloque">Escríbelos como aparecen en tu identificación oficial, sin abreviaturas ni apodos.</p><p class="texto-corrido">Texto.</p>';
    const linea = (kind) => parseFloat(getComputedStyle(t.querySelector(kind)).lineHeight);
    const b = t.querySelector('.bajada');
    return { bajada: getComputedStyle(b).maxWidth, ayuda: getComputedStyle(t.querySelector('.ayuda-bloque')).maxWidth, corrido: getComputedStyle(t.querySelector('.texto-corrido')).maxWidth, renglones: Math.round(b.getBoundingClientRect().height / linea('.bajada')) };
  });
  assert.deepEqual([r.bajada, r.ayuda], ['none', 'none'], 'sin límite de 70ch');
  assert.notEqual(r.corrido, 'none', 'el texto corrido sí lo conserva');
  assert.equal(r.renglones, 1, 'una bajada de una oración cabe en un renglón de una tarjeta ancha');
  await p.context().close();
  const tel = await abreDesenlace(PERFILES.movil);
  const partidos = await tel.evaluate(() => {
    const l = document.createElement('p'); l.className = 'linea-datos';
    l.innerHTML = '<span class="linea-datos-item">Folio EJ-2026-000123</span> · <span class="linea-datos-item">Recibida el 17 de octubre de 2026</span> · <span class="linea-datos-item">Revisión 2 de 3</span>';
    /* En una caja angosta un dato largo sí se partiría si pudiera: así la prueba lo distingue. */
    const caja = document.createElement('div'); caja.className = 'tarjeta'; caja.append(l); document.querySelector('main').append(caja);
    l.style.maxWidth = '160px';
    return [...l.querySelectorAll('.linea-datos-item')].map((s) => s.getClientRects().length);
  });
  assert.deepEqual(partidos, [1, 1, 1], 'en teléfono cada dato queda en un solo renglón');
  await tel.context().close();
});

test('los motivos frecuentes no se parten ni se encogen, y al pasar el cursor no parecen elegidos (P135)', async () => {
  const p = await abreGuia();
  const largo = p.locator('#m-chips [data-chip-fijo]', { hasText: 'No coincide con el nombre de quien solicita' });
  const m = await largo.evaluate((b) => { const c = getComputedStyle(b); return { encoge: c.flexShrink, ancho: c.maxWidth, alto: Math.round(b.getBoundingClientRect().height), min: parseFloat(c.minHeight) }; });
  assert.deepEqual([m.encoge, m.ancho], ['0', '100%']);
  assert.ok(m.alto <= m.min + 1, `el motivo largo va en un renglón: ${JSON.stringify(m)}`);
  await largo.hover();
  const encima = await largo.evaluate((b) => { const c = getComputedStyle(b); return [c.backgroundColor, c.borderColor]; });
  assert.deepEqual(encima, ['rgb(255, 255, 255)', 'rgb(26, 86, 168)'], 'con el cursor encima sólo cambia el borde');
  /* En un texto largo los chips no quedan elegidos; en un campo corto, sí (aria-pressed). */
  assert.equal(await largo.evaluate((b) => { b.setAttribute('aria-pressed', 'true'); return getComputedStyle(b).backgroundColor; }), 'rgb(238, 243, 250)', 'elegido sí toma el fondo azul claro');
  await p.context().close();
});

/* ----- Versión 1.4.2: P126 a P131 (auditoría integral del 17 oct) ----- */

test('una etiqueta de estado larga se parte en renglones en teléfono; en una tabla de computadora va en una línea (P126)', async () => {
  const largo = 'Requiere corrección de la identificación oficial y del comprobante de domicilio';
  const mide = (p) => p.evaluate((t) => {
    const el = FormKit.estado(document.getElementById('estado-solicitud'), { tono: 'atencion', texto: t });
    const tabla = document.createElement('table'); tabla.className = 'tabla'; tabla.innerHTML = '<tbody><tr><td><span class="estado estado-ok">Validada</span></td></tr></tbody>'; document.body.append(tabla);
    return { derecha: el.getBoundingClientRect().right, ancho: document.documentElement.clientWidth, desborde: document.documentElement.scrollWidth - document.documentElement.clientWidth, enTabla: getComputedStyle(tabla.querySelector('.estado')).whiteSpace };
  }, largo);
  const tel = await abreDesenlace(PERFILES.movil);
  const m = await mide(tel);
  assert.ok(m.derecha <= m.ancho, `la etiqueta cabe en la pantalla: ${JSON.stringify(m)}`);
  assert.equal(m.desborde, 0, 'y la página no se desborda');
  assert.equal(m.enTabla, 'normal', 'en teléfono, también en la tabla se parte');
  await tel.context().close();
  const esc = await abreDesenlace();
  assert.equal((await mide(esc)).enTabla, 'nowrap', 'en una tabla de computadora va en una línea');
  await esc.context().close();
});

test('la foto viaja sin EXIF ni ubicación aunque recodificada pese más o no se pueda recodificar; la que no se puede limpiar se agrega como está (P127)', async () => {
  const p = await abre();
  /* Un JPG ya muy comprimido: recodificado pesa más que el original, que trae EXIF con GPS. */
  const base = Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 400, 300); g.addColorStop(0, '#2a6'); g.addColorStop(1, '#a26'); x.fillStyle = g; x.fillRect(0, 0, 400, 300); return c.toDataURL('image/jpeg', 0.2).split(',')[1]; }), 'base64');
  const foto = jpegConExif(base);
  const entrada = '[data-campo="retrato"] input[type="file"]:not([data-entrada-camara])';
  const sube = async (archivo) => { await p.setInputFiles(entrada, [archivo]); await p.waitForSelector('[data-campo="retrato"] .arch:not([data-estado="procesando"]):not([data-estado="espera"])'); };
  const enviado = () => p.evaluate(async () => {
    const a = FormKit.iniciar(document.getElementById('formulario')).payload().archivos[0];
    const b = new Uint8Array(await a.blob.arrayBuffer());
    let exif = false; for (let i = 0; i + 5 < b.length; i++) if (b[i] === 0x45 && b[i + 1] === 0x78 && b[i + 2] === 0x69 && b[i + 3] === 0x66 && b[i + 4] === 0) { exif = true; break; }
    return { exif, lat: a.lat_captura, tipo: a.tipo, jpg: b[0] === 0xFF && b[1] === 0xD8, recodificada: !!a.dimensiones };
  });
  assert.ok(foto.includes(Buffer.from('Exif\0')), 'la foto de prueba trae EXIF');
  await sube({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: foto });
  assert.deepEqual(await enviado(), { exif: false, lat: undefined, tipo: 'image/jpeg', jpg: true, recodificada: true }, 'recodificada, aunque pese más que la original (no basta quitarle el EXIF)');
  await p.click('[data-campo="retrato"] .arch-quitar');
  await p.evaluate(() => { window.createImageBitmap = undefined; });
  await sube({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: foto });
  assert.deepEqual(await enviado(), { exif: false, lat: undefined, tipo: 'image/jpeg', jpg: true, recodificada: false }, 'sin poder recodificar, al JPG se le quitan los metadatos');
  await p.click('[data-campo="retrato"] .arch-quitar');
  await sube({ name: 'foto.png', mimeType: 'image/png', buffer: pngRuido(400, 300) });
  assert.equal(await p.locator('[data-campo="retrato"] .arch').getAttribute('data-estado'), 'listo', 'un PNG que no se pudo recodificar se agrega como está (decisión de la Secretaría, 18 oct 2026)');
  await p.context().close();
});

test('la fecha del acuse va en 24 horas, en la hora de la Ciudad, salvo que la configuración pida 12 (P128)', async () => {
  const p = await abrePlantilla(navegador, servidor.url, { contexto: PERFILES.escritorio.contexto });
  const r = await p.evaluate(() => {
    FormKit.acuse.pinta({ folio: 'EJ-1', fecha: '2026-10-18T05:27:00Z' });
    const doce = { ...FormKit.config, fechas: { ...FormKit.config.fechas, horas24: false } };
    return { acuse: document.querySelector('[data-acuse-fecha]').textContent, medianoche: FormKit.utilidades.fechaHora('2026-10-18T06:05:00Z'), doce: FormKit.utilidades.fechaHora('2026-10-18T05:27:00Z', doce) };
  });
  assert.match(r.acuse, /^17 de octubre de 2026(,| a las) 23:27$/);
  assert.match(r.medianoche, /^18 de octubre de 2026(,| a las) 00:05$/, 'la medianoche es 00, no 24');
  assert.match(r.doce, /11:27\s?p\.\s?m\./, 'con horas24 = false, en 12 horas');
  await p.context().close();
});

test('FormKit.aviso lleva pasos y un párrafo con enlace, con su cuerpo en un div; un <p class="aviso"> se vuelve <div> (P131)', async () => {
  const p = await abreDesenlace();
  const r = await p.evaluate(() => {
    const enlace = Object.assign(document.createElement('a'), { href: '#resultado', textContent: 'el expediente' });
    const parrafo = document.createElement('p'); parrafo.append('Revisa ', enlace, '.');
    const a = FormKit.aviso(document.getElementById('avisos'), { tono: 'advertencia', titulo: 'Devuelta para corregir', texto: parrafo, pasos: ['Abre «Mis documentos».', 'Sube la identificación.'] });
    const viejo = Object.assign(document.createElement('p'), { className: 'aviso', id: 'aviso-p' }); viejo.dataset.dato = 'x'; document.body.append(viejo);
    const b = FormKit.aviso(viejo, { tono: 'ok', texto: 'Listo.', pasos: ['Uno', 'Dos'] });
    return { cuerpo: a.querySelector(':scope > .aviso-texto').tagName, enlace: a.querySelector('.aviso-texto a').textContent, pasos: [...a.querySelectorAll('ol.secuencia > li.secuencia-item')].map((l) => l.textContent), b: [b.tagName, b.id, b.dataset.dato, b.className, document.getElementById('aviso-p') === b, b.querySelectorAll('li').length] };
  });
  assert.deepEqual(r, { cuerpo: 'DIV', enlace: 'el expediente', pasos: ['Abre «Mis documentos».', 'Sube la identificación.'], b: ['DIV', 'aviso-p', 'x', 'aviso aviso-ok', true, 2] });
  await p.waitForFunction(() => document.querySelector('[data-anuncios]').textContent === 'Devuelta para corregir Revisa el expediente. Abre «Mis documentos». Sube la identificación.');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

/* ----- Versión 1.6.4: la acomodación de la página es de quien arma (FRM-13) ----- */

test('acomodación propia: campos que no son hermanos en un renglón y la página en dos columnas pasan; reordenar con CSS o con tabindex no (FRM-13)', async () => {
  const sitio = mkdtempSync(resolve(tmpdir(), 'formkit-acomodo-'));
  copiaCarpeta(resolve(RAIZ, 'codigo'), resolve(sitio, 'formkit'));
  const pagina = (hoja, extra = '') => `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Registro de arbolado</title>
<link rel="stylesheet" href="formkit/css/tokens.css"><link rel="stylesheet" href="formkit/css/base.css"><link rel="stylesheet" href="formkit/css/nucleo.css"><link rel="stylesheet" href="${hoja}"></head>
<body><main class="pagina"><form class="tarjeta" data-formkit novalidate><h1 class="titulo-paso">Registro de arbolado</h1>
<div class="dos-columnas">
<section><h2 class="titulo-bloque">El árbol</h2><div class="fila">
<div class="campo" data-campo="especie" data-uso="Identificar el árbol."><label class="etiqueta" for="especie">Especie</label><input class="control" id="especie" name="especie" type="text" autocomplete="off"></div>
<div class="campo" data-campo="estado" data-uso="Saber si necesita atención."><label class="etiqueta" for="estado">Cómo se ve el árbol</label><input class="control" id="estado" name="estado" type="text" autocomplete="off"></div>
</div></section>
<section><h2 class="titulo-bloque">El lugar</h2>
<div class="campo" data-campo="referencia" data-uso="Encontrar el árbol."><label class="etiqueta" for="referencia">Referencia del lugar</label><input class="control" id="referencia" name="referencia" type="text" autocomplete="off"${extra}></div>
</section></div>
<div class="acciones"><button type="submit" class="btn btn-primario" data-accion="enviar">Enviar</button></div></form></main>
<script src="proyecto.js"></script><script src="formkit/js/validaciones.config.js"></script><script src="formkit/js/iconos.js"></script><script src="formkit/js/formkit.core.js"></script></body></html>`;
  writeFileSync(resolve(sitio, 'proyecto.js'), 'window.FORMKIT_CONFIG = {};\n');
  /* La hoja del proyecto: dos columnas desde computadora, móvil primero (FRM-60). */
  const columnas = '@media (min-width:1024px){.dos-columnas{display:grid;grid-template-columns:1fr 1fr;gap:var(--e-6)}}\n';
  writeFileSync(resolve(sitio, 'libre.css'), columnas);
  writeFileSync(resolve(sitio, 'desordenado.css'), `${columnas}@media (min-width:1024px){.dos-columnas > :first-child{order:2}}\n`);
  writeFileSync(resolve(sitio, 'libre.html'), pagina('libre.css'));
  writeFileSync(resolve(sitio, 'desordenado.html'), pagina('desordenado.css', ' tabindex="3"'));
  /* Las dos comprobaciones a la vez: cada una abre su navegador y tarda. */
  const comprueba = (f) => new Promise((ok) => execFile(process.execPath, [resolve(RAIZ, 'herramientas/comprobar-formulario.mjs'), resolve(sitio, f)], { encoding: 'utf8' }, (e, stdout, stderr) => ok({ status: e ? e.code : 0, stdout, stderr })));
  const [libre, desordenado] = await Promise.all([comprueba('libre.html'), comprueba('desordenado.html')]);

  assert.equal(libre.status, 0, `la acomodación propia es válida:\n${libre.stdout}${libre.stderr}`);
  assert.match(libre.stdout, /el orden que se ve es el del código/);

  assert.equal(desordenado.status, 1, desordenado.stdout);
  assert.match(desordenado.stdout, /«referencia» se ve a la izquierda de «especie», que va antes en el código \(1280 px\)/, 'dice qué bloque se movió y a qué ancho');
  assert.match(desordenado.stdout, /tabindex="3" en «referencia»/, 'y el tabindex positivo');
});

/* ----- Versión 1.7.0: lo que encontró el Control de compensaciones ambientales ----- */

const abre17 = (perfil = PERFILES.escritorio) => abrePagina(navegador, servidor.url, 'pruebas/paginas/correcciones-17.html', { contexto: perfil.contexto });
/* La consola, sin el aviso esperado del catálogo «promoventes», que la página carga tarde a propósito. */
const consola17 = (p) => p.registro.filter((x) => !x.includes('«promoventes»'));

test('mayúsculas, sólo enteros y separador de miles al escribir; el dato viaja limpio (data-mayusculas, data-enteros, data-miles)', async () => {
  const p = await abre17();
  await p.click('#razon_social');
  await p.keyboard.type('constructora ñandú');
  assert.equal(await p.inputValue('#razon_social'), 'CONSTRUCTORA ÑANDÚ', 'se ve en mayúsculas mientras se escribe');
  await p.keyboard.press('Home'); await p.keyboard.type('la ');
  assert.equal(await p.inputValue('#razon_social'), 'LA CONSTRUCTORA ÑANDÚ', 'el cursor no salta al final');
  assert.equal(await p.getAttribute('#razon_social', 'autocapitalize'), 'characters');
  await p.click('#arboles'); await p.keyboard.type('1a2.5 3');
  assert.equal(await p.inputValue('#arboles'), '1253', 'sólo quedan los dígitos');
  assert.equal(await p.getAttribute('#arboles', 'inputmode'), 'numeric', 'teclado numérico en el teléfono');
  await p.fill('#monto', '1234567.5'); await p.keyboard.press('Tab');
  assert.equal(await p.inputValue('#monto'), '1,234,567.5', 'al salir se ve con separador de miles');
  assert.equal(await error(p, 'monto'), '', 'y no es un error');
  await p.fill('#monto', '12,5,0'); await p.keyboard.press('Tab');
  assert.equal(await error(p, 'monto'), '', 'las comas se toman como separador de miles');
  await p.fill('#monto', 'mil'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'monto'), /solo números/, 'lo que no es número es un error, aunque el campo no declare data-formato');
  await p.fill('#monto', '26981.30');
  /* Un valor que escribe la página (por ejemplo, un convertidor) se agrupa al avisar el cambio. */
  await p.evaluate(() => { const c = document.getElementById('superficie'); c.value = '20000.00'; c.dispatchEvent(new Event('change', { bubbles: true })); });
  assert.equal(await p.inputValue('#superficie'), '20,000.00');
  await p.click('[data-accion="enviar"]');
  await p.waitForFunction(() => window.__payload);
  const { datos } = await p.evaluate(() => window.__payload);
  assert.equal(datos.razon_social, 'LA CONSTRUCTORA ÑANDÚ');
  assert.equal(datos.arboles, '1253');
  assert.equal(datos.monto, '26981.30', 'el monto viaja sin comas');
  assert.equal(datos.superficie, '20000.00', 'la superficie viaja sin comas');
  assert.deepEqual(consola17(p), [], 'consola limpia');
  await p.context().close();
});

test('unidad antes del número y anillo de foco alrededor del grupo, sin encimarse en la unidad', async () => {
  const p = await abre17();
  const antes = await p.locator('[data-campo="monto"] .control-unidad').evaluate((el) => { const s = getComputedStyle(el); return { izq: s.borderTopLeftRadius, der: s.borderTopRightRadius, bordeDer: s.borderRightWidth }; });
  assert.notEqual(antes.izq, '0px', 'la unidad de la izquierda redondea su lado izquierdo');
  assert.equal(antes.der, '0px');
  assert.equal(antes.bordeDer, '0px', 'y no duplica el borde con el control');
  assert.equal(await p.locator('#monto').evaluate((el) => getComputedStyle(el).borderTopLeftRadius), '0px', 'el control se une sin esquina a la unidad');
  await p.focus('#monto');
  const foco = await p.evaluate(() => ({ grupo: getComputedStyle(document.querySelector('[data-campo="monto"] .control-grupo')).outlineStyle, control: getComputedStyle(document.getElementById('monto')).outlineStyle, sombra: getComputedStyle(document.getElementById('monto')).boxShadow }));
  assert.equal(foco.grupo, 'solid', 'el anillo rodea el grupo completo');
  assert.equal(foco.control, 'none', 'el control no dibuja otro anillo encima de la unidad');
  assert.equal(foco.sombra, 'none');
  await p.context().close();
});

test('pestañas anidadas: elegir una pestaña interna no oculta el panel del grupo externo', async () => {
  const p = await abre17();
  await p.click('#pi2');
  assert.ok(await p.locator('#pb2').isVisible(), 'se ve el panel interno elegido');
  assert.ok(await p.locator('#pa1').isVisible(), 'el panel externo sigue a la vista');
  assert.equal(await p.getAttribute('#pe1', 'aria-selected'), 'true', 'la pestaña externa sigue elegida');
  await p.focus('#pi2'); await p.keyboard.press('ArrowLeft');
  assert.equal(await p.getAttribute('#pi1', 'aria-selected'), 'true', 'las flechas mueven dentro del grupo interno');
  assert.equal(await p.getAttribute('#pe1', 'aria-selected'), 'true', 'sin tocar el externo');
  await p.click('#pe2');
  assert.ok(await p.locator('#pa2').isVisible());
  assert.ok(await p.locator('#pa1').isHidden(), 'el grupo externo cambia de panel con sus propias pestañas');
  assert.deepEqual(consola17(p), [], 'consola limpia');
  await p.context().close();
});

test('lista con búsqueda: un catálogo que llega después aparece y quita el aviso de «no cargó la lista»', async () => {
  const p = await abre17();
  p.registro.length = 0; /* el aviso de consola por el catálogo que aún no llega es esperado */
  assert.ok(await p.locator('[data-campo="promovente"] .combo-sin-lista').isVisible(), 'sin catálogo, se avisa');
  await p.evaluate(() => { window.FORMKIT_CATALOGOS.promoventes = ['Inmobiliaria Fresno', 'Constructora Ahuehuete']; FormKit.combo.recarga(); });
  assert.equal(await p.locator('[data-campo="promovente"] .combo-sin-lista').count(), 0, 'al recargar se quita el aviso');
  await p.click('#promovente'); await p.keyboard.type('fres');
  await p.locator('#promovente').press('ArrowDown'); await p.locator('#promovente').press('Enter');
  assert.equal(await p.inputValue('#promovente'), 'Inmobiliaria Fresno', 'y se elige del catálogo nuevo');
  await p.fill('#promovente', 'Otra empresa'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'promovente'), /lista/, 'la lista vuelve a ser cerrada');
  await p.context().close();
});

test('servidor: las condiciones dentro de un grupo repetible se leen fila por fila; mayúsculas, miles y enteros', async () => {
  const { validaPayload } = await import('../codigo/servidor/validar.mjs');
  const esquema = { repetibles: ['g'], campos: {
    'g.#.tipo': { etiqueta: 'Tipo', tipo: 'opcion', requerido: true, opciones: ['A', 'B'], atributos: {} },
    'g.#.cantidad': { etiqueta: 'Cantidad', tipo: 'texto', requerido: true, condiciones: [{ campo: 'g.#.tipo', valores: ['A'] }], atributos: { enteros: '', miles: '' } },
    nombre: { etiqueta: 'Nombre', tipo: 'texto', atributos: { mayusculas: '' } }
  } };
  const r = validaPayload({ datos: { 'g.0.tipo': 'A', 'g.1.tipo': 'A', 'g.1.cantidad': 'abc', 'g.2.tipo': 'B', 'g.2.cantidad': '5', 'g.3.tipo': 'A', 'g.3.cantidad': '12,500', 'g.4.tipo': 'A', 'g.4.cantidad': '1.5', nombre: 'Juan pérez' }, meta: { idempotencia: 'x' } }, esquema);
  const de = (c) => r.errores.filter((e) => e.campo === c).map((e) => e.mensaje);
  assert.match(de('g.0.cantidad').join(), /Completa/, 'fila 0: tipo A sin cantidad se exige (con 1.6.4 pasaba)');
  assert.match(de('g.1.cantidad').join(), /solo números/, 'fila 1: formato revisado');
  assert.deepEqual(de('g.2.cantidad'), [], 'fila 2: tipo B no pide cantidad');
  assert.ok(!('g.2.cantidad' in r.datos) && r.senales.some((s) => s.includes('g.2.cantidad')), 'y lo que llegó se descarta con una señal');
  assert.equal(r.datos['g.3.cantidad'], '12500', 'la coma de miles se quita');
  assert.match(de('g.4.cantidad').join(), /entero/, 'data-enteros rechaza decimales');
  assert.equal(r.datos.nombre, 'JUAN PÉREZ', 'data-mayusculas se repite en el servidor');
});

test('comprobar-formulario --apps-script: guiones y estilos dentro del HTML se admiten; style= y onclick= no', async () => {
  const sitio = mkdtempSync(resolve(tmpdir(), 'formkit-appsscript-'));
  copiaCarpeta(resolve(RAIZ, 'codigo'), resolve(sitio, 'formkit'));
  const pagina = (extra = '') => `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Captura interna</title>
<link rel="stylesheet" href="formkit/css/tokens.css"><link rel="stylesheet" href="formkit/css/base.css"><link rel="stylesheet" href="formkit/css/nucleo.css"><style>.nota-propia{margin:0}</style></head>
<body><main class="pagina"><form class="tarjeta" data-formkit novalidate><h1 class="titulo-paso">Captura interna</h1>
<div class="campo" data-campo="expediente" data-requerido data-uso="Identificar el expediente."><label class="etiqueta" for="expediente">Expediente</label><input class="control" id="expediente" name="expediente" type="text" autocomplete="off"${extra}></div>
<div class="acciones"><button type="submit" class="btn btn-primario" data-accion="enviar">Guardar</button></div></form></main>
<script>window.FORMKIT_CONFIG = {};</script><script src="formkit/js/validaciones.config.js"></script><script src="formkit/js/iconos.js"></script><script src="formkit/js/formkit.core.js"></script></body></html>`;
  writeFileSync(resolve(sitio, 'apps.html'), pagina());
  writeFileSync(resolve(sitio, 'apps-mal.html'), pagina(' onclick="void 0"'));
  const comprueba = (f, ...extra) => new Promise((ok) => execFile(process.execPath, [resolve(RAIZ, 'herramientas/comprobar-formulario.mjs'), resolve(sitio, f), ...extra], { encoding: 'utf8' }, (e, stdout, stderr) => ok({ status: e ? e.code : 0, stdout, stderr })));
  const [sin, con, mal] = await Promise.all([comprueba('apps.html'), comprueba('apps.html', '--apps-script'), comprueba('apps-mal.html', '--apps-script')]);
  assert.equal(sin.status, 1, 'sin la bandera, lo que va dentro del HTML falla');
  assert.match(sin.stdout, /<script> en línea/);
  assert.match(sin.stdout, /<style> en la página/);
  assert.equal(con.status, 0, `con --apps-script pasa:\n${con.stdout}${con.stderr}`);
  assert.match(con.stdout, /! Apps Script: 1 <script> y 1 <style>/, 'y queda como aviso');
  assert.equal(mal.status, 1, 'un manejador en línea sigue fallando');
  assert.match(mal.stdout, /onclick= en <input>/);
});

/* ----- Versión 1.8.0: reglas de interfaz aprendidas en los sistemas de captura interna ----- */

const abre18 = (perfil = PERFILES.escritorio) => abrePagina(navegador, servidor.url, 'pruebas/paginas/correcciones-18.html', { contexto: perfil.contexto });

test('una opción larga ensancha su campo al renglón completo y lleva el texto en title; una corta lo devuelve (FRM-88)', async () => {
  const p = await abre18();
  const estado = () => p.evaluate(() => ({ ancho: document.querySelector('[data-campo="area"]').hasAttribute('data-ancho-completo'), titulo: document.getElementById('area').getAttribute('title'), columnas: getComputedStyle(document.querySelector('[data-campo="area"]')).gridColumn }));
  await p.selectOption('#area', 'larga');
  const largo = await estado();
  assert.ok(largo.ancho, 'la opción larga no cabe: el campo toma el renglón');
  assert.match(largo.titulo, /^Dirección General de Zonas Urbanas/, 'y lleva el texto completo en title');
  assert.equal(largo.columnas, '1 / -1');
  await p.selectOption('#area', 'corta');
  const corto = await estado();
  assert.ok(!corto.ancho, 'la corta cabe: vuelve a su columna');
  assert.equal(corto.titulo, null, 'y el title que puso el núcleo se quita');
  await p.fill('#clave', 'X'.repeat(90)); await p.keyboard.press('Tab');
  assert.ok(await p.locator('[data-campo="clave"]').evaluate((el) => el.hasAttribute('data-ancho-completo')), 'un texto escrito que no cabe también ensancha su campo');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('un renglón que estaba oculto se mide al verse: no se ensancha por haber medido 0 (P222, FRM-88)', async () => {
  const p = await abre18();
  const anchos = () => p.evaluate(() => ['cantidad_oculta', 'unidad_oculta'].map((n) => document.querySelector(`[data-campo="${n}"]`).hasAttribute('data-ancho-completo')));
  assert.deepEqual(await anchos(), [false, false], 'cerrado no se decide nada');
  /* Sin caja (display:none) mide 0; un <details> cerrado sí conserva su ancho en Chromium. */
  assert.deepEqual(await p.evaluate(() => {
    const fila = document.querySelector('[data-campo="unidad_oculta"]').parentElement;
    fila.hidden = true;
    document.getElementById('area').dispatchEvent(new Event('change', { bubbles: true }));
    const r = document.querySelector('[data-campo="unidad_oculta"]').hasAttribute('data-ancho-completo');
    fila.hidden = false;
    return r;
  }), false, 'sin caja tampoco se decide nada');
  await p.click('#plegado summary');
  await p.waitForTimeout(100);
  assert.deepEqual(await anchos(), [false, false], 'abierto, «3» y «Horas» caben en su columna');
  const tops = await p.evaluate(() => ['cantidad_oculta', 'unidad_oculta'].map((n) => Math.round(document.getElementById(n).getBoundingClientRect().top)));
  assert.equal(tops[0], tops[1], 'y quedan en el mismo renglón');
  await p.selectOption('#unidad_oculta', 'larga');
  assert.deepEqual(await anchos(), [false, true], 'una opción larga sí ensancha su campo');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el texto largo crece sin barra hasta el 60 % de la pantalla y solo después se desplaza (FRM-15)', async () => {
  const p = await abre18();
  const mide = () => p.locator('#observaciones').evaluate((t) => ({ alto: t.clientHeight, contenido: t.scrollHeight, desplaza: getComputedStyle(t).overflowY, tope: t.hasAttribute('data-tope'), pantalla: innerHeight }));
  await p.fill('#observaciones', 'Renglón de prueba.\n'.repeat(6));
  const poco = await mide();
  assert.ok(poco.contenido <= poco.alto + 1, `con poco texto todo se ve: ${JSON.stringify(poco)}`);
  assert.equal(poco.desplaza, 'hidden', 'sin barra');
  await p.fill('#observaciones', 'Renglón de prueba.\n'.repeat(80));
  const mucho = await mide();
  assert.ok(mucho.alto <= mucho.pantalla * 0.6 + 2 && mucho.alto >= mucho.pantalla * 0.6 - 20, `el alto se detiene en el tope: ${JSON.stringify(mucho)}`);
  assert.ok(mucho.tope && mucho.desplaza === 'auto', 'pasado el tope, desplazamiento');
  await p.context().close();
});

test('el archivo elegido dice que se subirá al enviar, y el icono del botón sobrevive a «Enviando…» (FRM-52, FRM-37)', async () => {
  const p = await abre18();
  await p.setInputFiles('[data-campo="oficio"] input[type="file"]', { name: 'oficio.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%prueba\n') });
  await p.waitForFunction(() => document.querySelector('.arch-estado'));
  assert.match(await p.locator('.arch-estado').textContent(), /^Se subirá al enviar · /);
  await p.evaluate(() => { window.__espera = 600; });
  await p.click('#formulario [data-accion="enviar"]');
  await p.waitForFunction(() => document.querySelector('#formulario [data-accion="enviar"]').getAttribute('aria-busy') === 'true');
  const enviando = await p.locator('#formulario [data-accion="enviar"]').evaluate((b) => ({ texto: b.textContent.trim(), icono: !!b.querySelector('svg use') }));
  assert.deepEqual(enviando, { texto: 'Enviando…', icono: true }, 'el icono sigue mientras dice «Enviando…»');
  await p.waitForFunction(() => window.__enviados === 1);
  await p.waitForFunction(() => !document.querySelector('#formulario [data-accion="enviar"]').hasAttribute('aria-busy'));
  const despues = await p.locator('#formulario [data-accion="enviar"]').evaluate((b) => ({ texto: b.textContent.trim(), icono: !!b.querySelector('svg use') }));
  assert.deepEqual(despues, { texto: 'Guardar registro', icono: true }, 'y regresa con su texto y su icono');
  assert.equal(await p.evaluate(() => Object.values(FormKit.config.mensajes).filter((m) => typeof m === 'string' && /sólo/i.test(m)).length), 0, 'ningún mensaje de pantalla dice «sólo» (FRM-73)');
  await p.context().close();
});

test('cambios sin guardar: Escape, el botón y el velo muestran la barra; sin cambios o tras guardar cierra directo (FRM-89)', async () => {
  for (const perfil of [PERFILES.escritorio, PERFILES.movil]) {
    const p = await abre18(perfil);
    const abierto = () => p.evaluate(() => document.getElementById('d-registro').open);
    const barra = () => p.locator('#d-registro .cambios-barra').count();
    await p.click('#abre-registro');
    await p.keyboard.press('Escape');
    assert.equal(await abierto(), false, `${perfil.nombre}: sin cambios, Escape cierra`);
    await p.click('#abre-registro');
    await p.fill('#nota', 'Nota de prueba');
    await p.keyboard.press('Escape');
    assert.equal(await abierto(), true, `${perfil.nombre}: con cambios, Escape no cierra`);
    assert.equal(await barra(), 1, 'muestra la barra dentro del diálogo');
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Seguir editando', 'el foco va a la salida segura');
    assert.equal(await p.locator('#d-registro .cambios-barra').getAttribute('role'), 'alert');
    await p.click('[data-cambios-seguir]');
    assert.equal(await barra(), 0, '«Seguir editando» quita la barra');
    assert.equal(await p.inputValue('#nota'), 'Nota de prueba', 'y conserva lo escrito');
    await p.click('#cierra-registro');
    assert.equal(await abierto(), true, 'el botón de cerrar también pregunta');
    await p.click('[data-cambios-seguir]');
    if (perfil === PERFILES.escritorio) {
      await p.mouse.click(5, 5);
      assert.ok(await abierto() && await barra() === 1, 'el clic en el velo también pregunta');
    } else await p.click('#cierra-registro');
    await p.click('[data-cambios-cerrar]');
    assert.equal(await abierto(), false, '«Cerrar sin guardar» cierra');
    await p.click('#abre-registro');
    assert.equal(await barra(), 0, 'al volver a abrir no hay barra');
    await p.fill('#nota', 'Otra nota');
    await p.click('#form-registro [data-accion="enviar"]');
    await p.waitForFunction(() => window.__enviados === 1);
    await p.click('#cierra-registro');
    assert.equal(await abierto(), false, 'tras guardar, cerrar no pregunta');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('aviso «trabajando»: no se cierra con Escape, anuncia, muestra la palomita y se quita solo; con una falla se quita y el error sigue (FRM-90)', async () => {
  const p = await abre18();
  await p.focus('#clave');
  await p.evaluate(() => { window.__t = FormKit.trabajando({ tipo: 'archivos', texto: 'Subiendo 2 archivos…' }); });
  const aviso = p.locator('dialog.trabajando');
  assert.equal(await aviso.getAttribute('aria-busy'), 'true');
  assert.match(await p.locator('.trabajando-detalle').textContent(), /No cierres esta ventana/);
  assert.equal(await p.locator('.trabajando-flecha').count(), 1, 'archivos: hoja con flecha');
  await p.keyboard.press('Escape');
  assert.ok(await aviso.evaluate((d) => d.open), 'Escape no lo quita mientras trabaja');
  await p.mouse.click(5, 5);
  assert.ok(await aviso.evaluate((d) => d.open), 'un clic tampoco');
  assert.equal(await p.evaluate(() => document.getElementById('clave').matches(':focus') || document.getElementById('clave').inert || !!document.getElementById('clave').closest('[inert]')), false, 'lo de atrás no se usa mientras trabaja');
  await p.evaluate(() => { window.__t.texto('Subiendo 1 de 2…'); });
  assert.equal(await p.locator('.trabajando-texto').textContent(), 'Subiendo 1 de 2…');
  await p.evaluate(() => { window.__fin = false; window.__t.listo('Se subieron 2 archivos.', { ms: 300 }).then(() => { window.__fin = true; }); });
  assert.equal(await aviso.getAttribute('data-estado'), 'listo');
  assert.equal(await p.locator('.trabajando-ok').evaluate((el) => getComputedStyle(el).display), 'block', 'éxito con palomita');
  assert.equal(await p.locator('.trabajando-flecha').evaluate((el) => getComputedStyle(el).display), 'none');
  await p.waitForFunction(() => window.__fin === true);
  assert.equal(await p.locator('dialog.trabajando').count(), 0, 'se quita solo');
  assert.ok(await p.evaluate(() => document.activeElement.id === 'clave'), 'el foco vuelve a donde estaba');
  await p.evaluate(() => { window.__t = FormKit.trabajando({ texto: 'Asignando número…' }); });
  assert.equal(await p.locator('.trabajando-giro').count(), 1, 'lo demás: círculo que gira');
  await p.evaluate(() => { window.__t.listo('Número asignado.', { ms: 60000 }); });
  await p.locator('dialog.trabajando').click();
  assert.equal(await p.locator('dialog.trabajando').count(), 0, 'el éxito se quita con un clic');
  const falla = await p.evaluate(async () => { try { await FormKit.trabajando.durante(Promise.reject(new Error('sin red')), { texto: 'Guardando…', exito: 'Guardado.' }); return null; } catch (e) { return { mensaje: e.message, aviso: !!document.querySelector('dialog.trabajando') }; } });
  assert.deepEqual(falla, { mensaje: 'sin red', aviso: false }, 'una falla quita el aviso y el error sigue su camino');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el aviso «trabajando» no anima con movimiento reducido (FRM-90, FRM-65)', async () => {
  const p = await abre18({ contexto: { ...PERFILES.escritorio.contexto, reducedMotion: 'reduce' } });
  await p.evaluate(() => { FormKit.trabajando({ tipo: 'archivos', texto: 'Subiendo…' }); FormKit.trabajando({ texto: 'Asignando…' }); });
  await p.waitForTimeout(100);
  const anim = await p.evaluate(() => [...document.querySelectorAll('.trabajando-flecha, .trabajando-giro')].map((el) => el.getAnimations().filter((a) => a.playState === 'running').length));
  assert.deepEqual(anim, [0, 0], 'sin animación en curso');
  assert.ok(await p.locator('.trabajando-flecha').first().evaluate((el) => getComputedStyle(el).opacity === '1'), 'la flecha queda fija y visible');
  await p.context().close();
});

test('«Ordenar por»: por columna o por un dato oculto, se conserva al repintar y se sincroniza con el encabezado (FRM-91)', async () => {
  const p = await abre18();
  const folios = () => p.locator('#marco tbody tr').evaluateAll((t) => t.map((x) => x.dataset.folio));
  assert.deepEqual(await folios(), ['EJ-002', 'EJ-003', 'EJ-001'], 'la vista elegida al cargar ya ordena (registrados recientemente)');
  assert.equal(await p.locator('#marco th:nth-child(2)').getAttribute('aria-sort'), 'descending');
  await p.selectOption('#orden', 'antiguos');
  assert.deepEqual(await folios(), ['EJ-001', 'EJ-003', 'EJ-002']);
  await p.selectOption('#orden', 'editados');
  assert.deepEqual(await folios(), ['EJ-001', 'EJ-003', 'EJ-002'], 'por el dato oculto data-editado');
  assert.deepEqual(await p.locator('#marco th').evaluateAll((t) => t.map((x) => x.getAttribute('aria-sort'))), ['none', 'none'], 'ningún encabezado dice un orden que no es el suyo');
  /* Una fila nueva llega al repintar: va a su lugar en la vista elegida. */
  await p.evaluate(() => { const m = document.getElementById('marco'); const tr = document.createElement('tr'); tr.dataset.folio = 'EJ-009'; tr.dataset.editado = '2026-04-01T10:00'; tr.innerHTML = '<td>EJ-009</td><td>01/01/2026</td>'; m.querySelector('tbody').appendChild(tr); m.dispatchEvent(new CustomEvent('formkit:tabla')); });
  assert.deepEqual(await folios(), ['EJ-009', 'EJ-001', 'EJ-003', 'EJ-002'], 'la vista se conserva al repintar');
  await p.click('#marco th:nth-child(2) button');
  assert.equal(await p.inputValue('#orden'), 'antiguos', 'ordenar desde el encabezado pone el menú en la vista que coincide');
  await p.click('#marco th:nth-child(1) button');
  assert.equal(await p.inputValue('#orden'), '', 'o en blanco si ninguna coincide');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

/* ----- 1.9.0, bloque A: lo que encontró el Sistema de acreditaciones de poda, sobre
   pruebas/paginas/correcciones-19.html ----- */
const abre19 = (perfil = PERFILES.escritorio) => abrePagina(navegador, servidor.url, 'pruebas/paginas/correcciones-19.html', { contexto: perfil.contexto });
const pega = (p, sel, texto) => p.evaluate(([s, t]) => {
  const el = document.querySelector(s);
  el.focus();
  el.setSelectionRange(el.value.length, el.value.length);
  const dt = new DataTransfer();
  dt.setData('text/plain', t);
  el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
}, [sel, texto]);

test('lo pegado se limpia antes de medir el largo: fecha con espacios, CURP, RFC y folio fiscal (P152, P155)', async () => {
  const p = await abre19();
  await pega(p, '#nacimiento', ' 1990 - 05 - 15 ');
  assert.equal(await p.inputValue('#nacimiento'), '15/05/1990', 'la fecha AAAA-MM-DD con espacios queda como día/mes/año, no como otra fecha');
  await p.fill('#nacimiento', '');
  await pega(p, '#nacimiento', '15-05-1990');
  assert.equal(await p.inputValue('#nacimiento'), '15/05/1990', 'DD-MM-AAAA también');
  await pega(p, '#curp', ' PUEF 900515-HDFRJL04 ');
  assert.equal(await p.inputValue('#curp'), 'PUEF900515HDFRJL04', 'la CURP con espacios y guion no se corta en 18');
  await pega(p, '#rfc', 'ÑAÑ-850101-AB1');
  assert.equal(await p.inputValue('#rfc'), 'ÑAÑ850101AB1', 'el RFC con guiones conserva la Ñ y no se corta');
  await pega(p, '#folio', ' 6f9619ff 8b86 d011 b42d 00c04fc964ff ');
  assert.equal(await p.inputValue('#folio'), '6F9619FF-8B86-D011-B42D-00C04FC964FF', 'el folio fiscal pegado con espacios queda completo');
  await p.keyboard.press('Tab');
  for (const c of ['nacimiento', 'curp', 'rfc', 'folio']) assert.equal(await error(p, c), '', `${c}: sin error tras pegar`);
  await pega(p, '#curp', 'PUEF900515HDFRJL04EXTRA');
  assert.equal(await p.inputValue('#curp'), 'PUEF900515HDFRJL04', 'lo que sobra después de limpiar sí se corta en el máximo');
  await pega(p, '#nota', 'texto con espacios largos');
  assert.equal(await p.inputValue('#nota'), '', 'un campo sin formato con limpieza pega como siempre (el navegador decide)');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('la lista con opción de escribir valida su data-formato (P156)', async () => {
  const p = await abre19();
  await p.fill('#cp', '123'); await p.keyboard.press('Tab');
  assert.match(await error(p, 'cp'), /5 dígitos/, 'un código de 3 dígitos no pasa en una lista libre con formato');
  await p.fill('#cp', '01000'); await p.keyboard.press('Tab');
  assert.equal(await error(p, 'cp'), '', 'lo que no está en la lista pero cumple el formato se acepta');
  await p.context().close();
});

test('un PDF con contraseña se rechaza al cargarlo, y el servidor lo detecta igual (P153)', async () => {
  const p = await abre19();
  const cifrado = Buffer.from('%PDF-1.7\n1 0 obj<< /Type /Catalog >>endobj\ntrailer\n<< /Root 1 0 R /Encrypt 5 0 R /Size 6 >>\n%%EOF\n');
  await p.setInputFiles('[data-campo="oficio"] input[type="file"]', { name: 'oficio.pdf', mimeType: 'application/pdf', buffer: cifrado });
  await p.waitForSelector('[data-campo="oficio"] .arch[data-estado="error"]');
  assert.match(await p.locator('[data-campo="oficio"] .arch[data-estado="error"] .arch-estado').textContent(), /contraseña/, 'el archivo queda en error y dice que tiene contraseña');
  await p.click('[data-campo="oficio"] .arch-quitar');
  const limpio = Buffer.from('%PDF-1.7\n1 0 obj<< /Type /Catalog >>endobj\ntrailer\n<< /Root 1 0 R /Size 2 >>\n%%EOF\n');
  await p.setInputFiles('[data-campo="oficio"] input[type="file"]', { name: 'oficio.pdf', mimeType: 'application/pdf', buffer: limpio });
  await p.waitForSelector('[data-campo="oficio"] .arch[data-estado="listo"]');
  const { pdfCifrado } = await import('../codigo/servidor/validar.mjs');
  assert.equal(pdfCifrado(cifrado), true, 'validar.mjs: con /Encrypt');
  assert.equal(pdfCifrado(limpio), false, 'validar.mjs: sin /Encrypt');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

const llena19 = async (p) => {
  await p.fill('#cp', '06000');
  await p.keyboard.press('Tab');
};

test('con dos botones de envío, los dos quedan ocupados mientras se envía y el pulsado dice «Enviando…» (P157)', async () => {
  const p = await abre19();
  let suelta;
  const espera = new Promise((ok) => { suelta = ok; });
  let envios = 0;
  await p.route('**/api/prueba-19', async (r) => { envios++; await espera; await r.fulfill({ status: 200, contentType: 'application/json', body: '{"folio":"PRUEBA-19"}' }); });
  await llena19(p);
  await p.click('#sin-confirmar');
  await p.waitForFunction(() => document.getElementById('sin-confirmar').getAttribute('aria-busy') === 'true');
  assert.equal(await p.getAttribute('#crear', 'aria-disabled'), 'true', 'el otro botón también queda ocupado');
  assert.match(await p.textContent('#sin-confirmar'), /Enviando/, 'el que se pulsó dice «Enviando…»');
  assert.doesNotMatch(await p.textContent('#crear'), /Enviando/, 'el otro conserva su texto');
  await p.click('#crear', { force: true });
  suelta();
  await p.waitForFunction(() => !document.getElementById('crear').hasAttribute('aria-disabled'));
  assert.equal(envios, 1, 'un solo envío');
  await p.context().close();
});

test('un rechazo del servidor con {mensaje, enlace} se muestra con sus palabras y su enlace (P158)', async () => {
  const p = await abre19();
  await p.route('**/api/prueba-19', (r) => r.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ mensaje: 'La solicitud ya cambió de estado.', enlace: { href: '/bandeja.html', texto: 'Ver la bandeja' } }) }));
  await llena19(p);
  await p.click('#crear');
  await p.waitForSelector('[data-estado-envio]:not([hidden])');
  const aviso = p.locator('[data-estado-envio] .aviso-texto');
  assert.match(await aviso.textContent(), /La solicitud ya cambió de estado\./, 'el mensaje del servidor, no el genérico');
  assert.equal(await aviso.locator('a').getAttribute('href'), `${new URL(servidor.url).origin}/bandeja.html`, 'con su enlace');
  await p.unroute('**/api/prueba-19');
  await p.route('**/api/prueba-19', (r) => r.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ mensaje: 'No se puede.', enlace: { href: 'javascript:alert(1)', texto: 'Clic' } }) }));
  await p.click('#crear');
  await p.waitForFunction(() => /No se puede/.test(document.querySelector('[data-estado-envio] .aviso-texto').textContent));
  assert.equal(await aviso.locator('a').count(), 0, 'un enlace que no es http(s) no se pinta');
  await p.context().close();
});

/* ----- 1.9.0, bloque B: accesibilidad ----- */
const escuchaAnuncios = (p) => p.evaluate(() => {
  window.__anuncios = [];
  let antes = '';
  new MutationObserver(() => {
    const r = document.querySelector('[data-anuncios]');
    const t = r ? r.textContent : '';
    if (t && t !== antes) window.__anuncios.push(t);
    antes = t;
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
});
const anuncios = (p) => p.evaluate(() => window.__anuncios);

test('la lista con opción de escribir ofrece «Usar «…»» mientras no coincide, y se elige con el teclado (P225)', async () => {
  const p = await abre19();
  await escuchaAnuncios(p);
  await p.click('#cp');
  await p.keyboard.type('01000');
  const usar = p.locator('#cp ~ .combo-lista .combo-usar');
  assert.equal(await usar.count(), 1, 'la última fila dice que se puede usar lo escrito');
  assert.equal(await usar.getAttribute('role'), 'option', 'y es una opción elegible');
  assert.match(await usar.textContent(), /Usar «01000»/);
  await p.waitForTimeout(400);
  assert.match((await anuncios(p)).at(-1), /Un resultado/, 'el anuncio cuenta la fila');
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  assert.equal(await p.inputValue('#cp'), '01000', 'elegirla deja lo escrito');
  await p.fill('#cp', ''); await p.click('#cp'); await p.keyboard.type('06000');
  assert.equal(await usar.count(), 0, 'si coincide con una opción, no se ofrece');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('una foto que pesa más de cuatro veces el máximo no se lee y se rechaza con su motivo (P166)', async () => {
  const p = await abre19();
  const enorme = Buffer.alloc(5 * 1024 * 1024, 0xff);
  enorme.set([0xff, 0xd8, 0xff, 0xe0], 0);
  await p.setInputFiles('[data-campo="foto"] input[type="file"]', { name: 'arbol.jpg', mimeType: 'image/jpeg', buffer: enorme });
  await p.waitForSelector('[data-campo="foto"] [data-rechazos]:not(:empty)');
  assert.match(await p.locator('[data-campo="foto"] [data-rechazos]').textContent(), /demasiado para procesarla/);
  assert.equal(await p.locator('[data-campo="foto"] .lista-arch li').count(), 0, 'no se agrega ni se procesa');
  await p.context().close();
});

test('texto de ejemplo con contraste, bajada a 16 px y línea de datos sin desborde a 320 px con espaciado amplio (P173, P182, P187)', async () => {
  const p = await abre19({ contexto: { ...PERFILES.movil.contexto, viewport: { width: 320, height: 640 } } });
  assert.equal(await p.locator('#nota').evaluate((i) => getComputedStyle(i, '::placeholder').color), 'rgb(107, 110, 112)', 'el marcador usa --gris-cl');
  assert.equal(await p.locator('#bajada').evaluate((b) => getComputedStyle(b).fontSize), '16px', 'la bajada a 16 px');
  await p.addStyleTag({ content: '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important}p{margin-bottom:2em !important}' });
  const r = await p.locator('#linea').evaluate((l) => ({ linea: l.getBoundingClientRect().right, items: Math.max(...[...l.querySelectorAll('.linea-datos-item')].map((x) => x.getBoundingClientRect().right)), pagina: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  assert.ok(r.items <= r.linea + 1, `ningún dato sale de su línea (${r.items} > ${r.linea})`);
  assert.equal(r.pagina, 0, 'sin desborde horizontal');
  await p.context().close();
});

/* ----- 1.9.0 (bloque C) ----- */
test('con un solo archivo, el total es el máximo por archivo: un PDF de 26 MB entra en un campo de 30 MB (P154)', async () => {
  const p = await abre19();
  const pdf = Buffer.alloc(26 * 1024 * 1024, 0x20);
  pdf.write('%PDF-1.4\n', 0);
  pdf.write('\n%%EOF\n', pdf.length - 7);
  await p.setInputFiles('[data-campo="plano"] input[type="file"]', { name: 'plano.pdf', mimeType: 'application/pdf', buffer: pdf });
  await p.waitForFunction(() => document.querySelector('[data-campo="plano"] .lista-arch li') || document.querySelector('[data-campo="plano"] [data-rechazos]').textContent.trim(), null, { timeout: 15000 });
  assert.equal(await p.locator('[data-campo="plano"] [data-rechazos]').textContent(), '', 'sin rechazo por el total de 25 MB');
  assert.equal(await p.locator('[data-campo="plano"] .lista-arch li[data-estado="error"]').count(), 0);
  assert.equal(await p.locator('[data-campo="plano"] .lista-arch li').count(), 1, 'el plano se agrega');
  await p.context().close();
});

test('Roboto semi negrita es la de 600, no una 700 ni una sintética (P174)', async () => {
  const p = await abreGuia();
  const r = await p.evaluate(async () => { await document.fonts.load('600 16px Roboto'); return [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Roboto' && f.status === 'loaded').map((f) => f.weight); });
  assert.ok(r.includes('600'), `Roboto 600 cargada (${r.join(', ')})`);
  await p.context().close();
});

test('con movimiento reducido no hay transiciones (P176) y la tabla contiene lo que sólo oye el lector (P178)', async () => {
  const p = await abrePagina(navegador, servidor.url, PAGINAS.guia, { contexto: { ...PERFILES.escritorio.contexto, reducedMotion: 'reduce' } });
  assert.equal(await p.locator('.btn').first().evaluate((b) => getComputedStyle(b).transitionProperty), 'none');
  assert.equal(await p.locator('#m-tabla .tabla-marco').evaluate((m) => getComputedStyle(m).position), 'relative');
  await p.context().close();
});

test('«te toca actuar» atrasada: rojo de error, icono de alerta y plazo que se pone y se quita (P191)', async () => {
  const p = await abreGuia();
  const e = p.locator('#m-estado [data-demo-atrasada]');
  assert.equal(await e.evaluate((x) => getComputedStyle(x).backgroundColor), await p.evaluate(() => { const s = document.createElement('span'); s.style.background = 'var(--error-bg)'; document.body.append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; }));
  assert.equal(await e.locator('use').getAttribute('href'), '#i-alerta', 'conserva el icono de su familia');
  const attr = await p.evaluate(() => { const s = document.createElement('span'); s.className = 'estado estado-atencion'; document.body.append(s); FormKit.estado(s, { plazo: 'atrasada', texto: '11 días · atrasada' }); const puesto = s.dataset.plazo; FormKit.estado(s, { plazo: null }); return [puesto, s.dataset.plazo ?? null]; });
  assert.deepEqual(attr, ['atrasada', null]);
  await p.context().close();
});

test('botón compacto: 44 px en teléfono, 32 en computadora con ratón (P192)', async () => {
  for (const [perfil, alto] of [[PERFILES.movil, 44], [PERFILES.escritorio, 32]]) {
    const p = await abreGuia(perfil);
    const h = await p.locator('#m-tabla .btn-compacto').first().evaluate((b) => b.getBoundingClientRect().height);
    assert.ok(Math.abs(h - alto) < 1, `${perfil.nombre}: ${h} px`);
    await p.context().close();
  }
});

test('cambiar de documento mientras el anterior aún baja no deja «Worker was terminated» como error de la página (P220)', async () => {
  const p = await abreGuia();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  /* El primer PDF tarda en llegar: el cambio ocurre mientras su carga sigue en curso. */
  let pedido; const pidio = new Promise((ok) => { pedido = ok; });
  await p.route('**/lento.pdf', async (r) => { pedido(); await new Promise((ok) => setTimeout(ok, 1200)); await r.fallback({ url: r.request().url().replace('lento.pdf', 'comprobante-muestra.pdf') }); });
  await p.evaluate(() => { FormKit.visor.abre({ url: 'muestras/lento.pdf', titulo: 'Lento', archivo: 'lento.pdf' }); });
  await pidio;
  await p.evaluate(() => FormKit.visor.abre({ url: 'muestras/comprobante-muestra.pdf', titulo: 'Comprobante', archivo: 'comprobante-muestra.pdf' }));
  await p.waitForFunction(() => document.querySelectorAll('[data-visor] canvas').length === 2, null, { timeout: 15000 });
  await p.waitForTimeout(2500);
  assert.deepEqual(errores, [], 'sin errores de la página al cambiar de documento');
  assert.equal(await p.locator('[data-visor] [data-visor-titulo]').textContent(), 'Comprobante', 'queda el último documento');
  await p.context().close();
});

test('el visor no anuncia el acercamiento ni la hoja al cargar; sí el acercamiento que pide la persona (P181)', async () => {
  const p = await abreGuia();
  await escuchaAnuncios(p);
  await p.click('#m-visor [data-visor-url$=".pdf"]');
  await p.waitForFunction(() => document.querySelectorAll('#m-visor canvas').length === 2, null, { timeout: 15000 });
  await p.waitForTimeout(400);
  assert.equal(await p.locator('#m-visor [data-visor-zoom]').getAttribute('aria-live'), 'off', 'el acercamiento no es región viva');
  assert.equal(await p.locator('#m-visor [data-visor-pagina]').getAttribute('aria-live'), 'off', 'la hoja tampoco');
  assert.deepEqual((await anuncios(p)).filter((t) => /%|Hoja/.test(t)), [], 'nada de acercamiento ni hoja al cargar');
  await p.click('#m-visor [data-visor-accion="acercar"]');
  await p.waitForFunction(() => window.__anuncios.some((t) => /Acercamiento: 125 %/.test(t)));
  await p.context().close();
});

test('lista con búsqueda y fecha con «Hoy» alinean con su vecino en un renglón (P224)', async () => {
  const p = await abre19();
  const tops = await p.evaluate(() => ['cargo_224', 'lista_224', 'nota_224', 'dia_224'].map((n) => Math.round(document.getElementById(n).getBoundingClientRect().top)));
  assert.equal(tops[0], tops[1], `la lista queda a la altura del campo vecino: ${tops}`);
  assert.equal(tops[2], tops[3], `la fecha queda a la altura del campo vecino: ${tops}`);
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el visor lleva una sola barra de iconos con nombre, y cada hoja la suya para girarla (P227)', async () => {
  const p = await abreGuia();
  await p.click('#m-visor [data-visor-url$=".pdf"]');
  await p.waitForFunction(() => document.querySelectorAll('#m-visor canvas').length === 2, null, { timeout: 15000 });
  const iconos = await p.locator('#m-visor .visor-barra .visor-icono:visible').evaluateAll((bs) => bs.map((b) => {
    const r = b.getBoundingClientRect();
    return { nombre: b.getAttribute('aria-label'), ancho: r.width, alto: r.height };
  }));
  assert.ok(iconos.length >= 5, 'alejar, ajustar, acercar, girar y abrir');
  for (const i of iconos) {
    assert.ok(i.nombre, 'cada icono dice qué hace');
    assert.ok(i.ancho >= 44 && i.alto >= 44, `«${i.nombre}» mide al menos 44 px`);
  }
  /* Desde la 1.9.4 va arriba de la hoja, sin taparla (P246). */
  const arriba = await p.evaluate(() => {
    const b = document.querySelector('#m-visor [data-visor-girar-hoja="1"]').getBoundingClientRect();
    const h = document.querySelector('#m-visor canvas').getBoundingClientRect();
    return b.bottom <= h.top && Math.abs(b.right - h.right) <= 1;
  });
  assert.equal(arriba, true, '«Girar esta hoja» es un icono arriba de la hoja, a la derecha');
  await p.click('#m-visor [data-visor-accion="acercar"]');
  await p.waitForFunction(() => document.querySelector('#m-visor [data-visor-hojas]').dataset.zoom === '125');
  await p.click('#m-visor [data-visor-accion="ajustar"]');
  await p.waitForFunction(() => document.querySelector('#m-visor [data-visor-hojas]').dataset.zoom === '100');
  assert.equal((await p.locator('#m-visor [data-visor-zoom]').textContent()).trim(), '100 %', 'el «100 %» de la barra ajusta al ancho');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('la pregunta «¿Descartar lo capturado?» ocupa todo el ancho de la franja (P228)', async () => {
  const p = await abrePagina(navegador, servidor.url, PAGINAS['una-pagina'], { contexto: PERFILES.escritorio.contexto });
  await p.click('[data-toggle]'); await p.waitForTimeout(900);
  await p.reload(); await p.waitForSelector('form[data-formkit="listo"]');
  await p.click('[data-borrador="descartar"]');
  const [franja, pregunta] = await p.evaluate(() => {
    const f = document.querySelector('[data-franja-borrador]'), c = document.querySelector('[data-borrador-confirma]');
    const cs = getComputedStyle(f);
    return [f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), c.getBoundingClientRect().width];
  });
  assert.ok(pregunta >= franja - 1, `la pregunta mide lo que el interior de la franja: ${Math.round(pregunta)} de ${Math.round(franja)} px`);
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el visor gira una sola hoja y dice cómo quedó, para guardar el PDF derecho (P226)', async () => {
  const p = await abreGuia();
  await p.click('#m-visor [data-visor-url$=".pdf"]');
  await p.waitForFunction(() => document.querySelectorAll('#m-visor canvas').length === 2, null, { timeout: 15000 });
  const forma = () => p.locator('#m-visor canvas').evaluateAll((cs) => cs.map((c) => (c.width > c.height ? 'horizontal' : 'vertical')));
  assert.deepEqual(await forma(), ['vertical', 'vertical']);
  await p.evaluate(() => { window.giros = []; document.querySelector('#m-visor [data-visor]').addEventListener('formkit:visor-giro', (e) => window.giros.push(e.detail)); });
  const boton = p.locator('#m-visor [data-visor-girar-hoja="1"]');
  assert.equal(await boton.getAttribute('aria-label'), 'Girar la hoja 1', 'cada botón dice qué hoja gira');
  await boton.click();
  await p.waitForFunction(() => { const c = document.querySelector('#m-visor canvas'); return c && c.width > c.height; });
  assert.deepEqual(await forma(), ['horizontal', 'vertical'], 'solo gira la primera hoja');
  assert.deepEqual(await p.evaluate(() => FormKit.visor.giro()), { todas: 0, hojas: { 1: 90 } });
  assert.deepEqual(await p.evaluate(() => window.giros), [{ todas: 0, hojas: { 1: 90 } }], 'el giro se avisa con un evento');
  assert.equal(await p.evaluate(() => document.activeElement.dataset.visorGirarHoja), '1', 'el foco sigue en el botón de esa hoja');
  await p.click('#m-visor [data-visor-accion="girar"]');
  await p.waitForFunction(() => { const c = document.querySelectorAll('#m-visor canvas'); return c.length === 2 && c[1].width > c[1].height; });
  assert.deepEqual(await forma(), ['vertical', 'horizontal'], '«Girar» de la barra gira todas, sumado al giro de la hoja');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('después de un error, el primer clic en el botón cuenta aunque el resumen se quite al salir de la lista (P230)', async () => {
  const p = await abrePagina(navegador, servidor.url, 'pruebas/paginas/pulsacion.html', { contexto: PERFILES.escritorio.contexto });
  await p.click('[data-accion="enviar"]'); await p.waitForTimeout(200);
  assert.equal(await p.locator('.resumen-errores').count(), 1, 'sin el dato, aparece el resumen');
  /* Se elige de la lista con clic y, sin salir del campo, se pulsa el botón (SIGO, «Avisar que una parte le toca a otra área»). */
  await p.click('#area'); await p.keyboard.type('Uno');
  await p.locator('.combo-lista [role="option"]').first().click();
  assert.equal(await p.inputValue('#area'), 'Dirección de Prueba Uno');
  /* Como una persona: el puntero baja sobre el botón donde está ahora; el «blur» del campo corre al bajar. */
  const caja = await p.locator('[data-accion="enviar"]').boundingBox();
  await p.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await p.mouse.down(); await p.waitForTimeout(50); await p.mouse.up();
  await p.waitForTimeout(400);
  assert.equal(await p.evaluate(() => window.envios || 0), 1, 'un solo clic envía');
  assert.equal(await p.locator('.resumen-errores').count(), 0, 'el resumen se quita después del clic');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('todo diálogo trae la ✕ arriba y su salida de abajo queda a la vista (P231)', async () => {
  for (const perfil of [PERFILES.escritorio, PERFILES.movil || PERFILES.escritorio]) {
    const p = await abreGuia(perfil);
    await p.click('[data-abre-dialogo="demo-dialogo"]');
    const d = p.locator('#demo-dialogo');
    const x = d.locator(':scope > .dialogo-x');
    assert.equal(await x.count(), 1, 'el módulo agrega la ✕');
    assert.equal(await x.getAttribute('aria-label'), 'Cerrar');
    assert.ok(await d.locator('.dialogo-titulo').evaluate((t) => t === document.activeElement), 'el foco inicial va al título, no a la ✕ (GEO-60)');
    const [cd, cx] = [await d.boundingBox(), await x.boundingBox()];
    assert.ok(cx.y - cd.y < 30 && cd.x + cd.width - (cx.x + cx.width) < 30, 'la ✕ está en la esquina superior derecha');
    assert.ok(cx.width >= 44 && cx.height >= 44, 'la ✕ mide 44 px');
    /* El pie se ve sin bajar, aunque el contenido sea largo. */
    await d.evaluate((el) => { const t = el.querySelector('.dialogo-titulo'); for (let i = 0; i < 40; i++) t.insertAdjacentHTML('afterend', '<p>Renglón de prueba.</p>'); el.scrollTop = 0; });
    const pie = await d.locator('.dialogo-cierre').boundingBox();
    const vd = await d.boundingBox();
    assert.ok(pie.y + pie.height <= vd.y + vd.height + 1, `el pie queda dentro de la caja: ${Math.round(pie.y + pie.height)} de ${Math.round(vd.y + vd.height)}`);
    await x.click();
    assert.equal(await d.evaluate((el) => el.open), false, 'la ✕ cierra');
    /* En una confirmación, la ✕ es la salida segura. */
    const r = p.evaluate(() => FormKit.confirma(null, { titulo: '¿Anular el registro de prueba?', si: 'Anular registro', peligro: true }));
    await p.locator('dialog.dialogo-confirma > .dialogo-x').click();
    assert.equal(await r, false, 'la ✕ de la confirmación no actúa');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('botones suaves por lo que hacen: cada acción de un renglón con su color, sin competir con la principal (P232)', async () => {
  const p = await abreGuia();
  const datos = await p.evaluate(() => {
    const raiz = getComputedStyle(document.documentElement);
    const color = (v) => { const d = document.createElement('i'); d.style.color = raiz.getPropertyValue(v); document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
    const espera = { 'btn-confirma': ['--ok', '--blanco'], 'btn-confirma-suave': ['--ok-bg', '--ok-txt'], 'btn-peligro-suave': ['--error-bg', '--error-txt'], 'btn-regreso-suave': ['--azul-cl', '--azul'], 'btn-neutro-suave': ['--aviso-bg', '--texto'] };
    return Object.entries(espera).map(([clase, [fondo, texto]]) => {
      const b = document.querySelector(`.${clase}`); if (!b) return { clase, falta: true };
      const cs = getComputedStyle(b);
      return { clase, fondo: cs.backgroundColor === color(fondo), texto: cs.color === color(texto), alto: b.getBoundingClientRect().height };
    });
  });
  for (const d of datos) {
    assert.ok(!d.falta, `la guía muestra .${d.clase}`);
    assert.ok(d.fondo && d.texto, `.${d.clase} usa sus colores`);
    assert.ok(d.alto >= 44, `.${d.clase} mide 44 px de alto`);
  }
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('el botón para elegir archivos lleva en su nombre todo su texto visible, límite incluido (P233)', async () => {
  const p = await abrePagina(navegador, servidor.url, 'pruebas/paginas/correcciones-19.html', { contexto: PERFILES.escritorio.contexto });
  await p.addScriptTag({ path: resolve(RAIZ, 'vendor/axe-core/axe.min.js') });
  const r = await p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'rule', values: ['label-content-name-mismatch'] } })).violations.map((v) => v.nodes.map((n) => n.target.join(' '))));
  assert.deepEqual(r, [], 'axe: el nombre contiene lo que se ve (control por voz)');
  const nombre = await p.locator('.zona-carga').first().evaluate((b) => b.getAttribute('aria-labelledby').split(' ').map((id) => document.getElementById(id).textContent.trim()).join(' '));
  assert.match(nombre, /MB/, `el límite forma parte del nombre: «${nombre}»`);
  await p.context().close();
});

test('el visor copia el texto de un PDF escaneado, reconocido en el mismo equipo (P234)', async () => {
  const p = await abreGuia();
  const externas = [];
  p.on('request', (r) => { if (!r.url().startsWith(servidor.url) && !/^(data|blob):/.test(r.url())) externas.push(r.url()); });
  await p.click('#m-visor [data-visor-url$=".pdf"]');
  await p.waitForFunction(() => document.querySelectorAll('#m-visor canvas').length === 2, null, { timeout: 15000 });
  const activa = p.locator('#m-visor .ocr-boton');
  assert.equal(await activa.getAttribute('aria-label'), 'Copiar texto de una zona de la hoja');
  await activa.click();
  assert.equal(await activa.getAttribute('aria-pressed'), 'true', 'el botón dice que está activo');
  const toda = p.locator('#m-visor .ocr-franja button').first();
  assert.equal((await toda.textContent()).trim(), 'Toda la hoja 1', '«Toda la hoja» es la salida sin dibujar');
  await p.keyboard.press('Escape');
  assert.equal(await activa.getAttribute('aria-pressed'), 'false', 'Escape sale del modo de dibujar sin cerrar el visor');
  /* Un recuadro dibujado con el ratón sobre la parte de arriba de la hoja. */
  await activa.click();
  await p.locator('#m-visor .visor-lienzo').first().scrollIntoViewIfNeeded();
  const hoja = await p.locator('#m-visor .visor-lienzo').first().boundingBox();
  await p.mouse.move(hoja.x + hoja.width * 0.05, hoja.y + hoja.height * 0.03);
  await p.mouse.down(); await p.mouse.move(hoja.x + hoja.width * 0.95, hoja.y + hoja.height * 0.3, { steps: 5 }); await p.mouse.up();
  const texto = p.locator('#m-visor .ocr-texto');
  await p.waitForFunction(() => /^(Listo|No se)/.test(document.querySelector('#m-visor .ocr-estado').textContent), null, { timeout: 90000 });
  const leido = await texto.inputValue();
  assert.match(leido, /P[ée]rez/i, `reconoce el texto de la zona: «${leido.slice(0, 120)}»`);
  assert.ok(await p.evaluate(() => document.activeElement.textContent.trim() === 'Copiar texto'), 'el foco va a «Copiar texto»');
  assert.deepEqual(externas, [], 'nada sale del equipo');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

/* ----- 1.9.3, sobre pruebas/paginas/correcciones-193.html: lo que pidió SIGO en su segunda vuelta ----- */
const R193 = 'pruebas/paginas/correcciones-193.html';

test('un renglón con fecha y hora se parte según su espacio, no el de la ventana (P235)', async () => {
  const p = await abrePagina(navegador, servidor.url, R193, { contexto: PERFILES.escritorio.contexto });
  const mide = () => p.evaluate(() => {
    const f = document.querySelector('#formulario').getBoundingClientRect();
    const fila = document.querySelector('.fila');
    const campos = [...fila.children].map((c) => c.getBoundingClientRect());
    const fuera = [...document.querySelectorAll('.fecha-grupo > *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > f.right + 0.5 || r.left < f.left - 0.5; }).map((e) => e.textContent.trim() || e.id);
    const hoy = [...document.querySelectorAll('.fecha-grupo')].map((g) => { const [c, b] = g.children; return c.getBoundingClientRect().top === b.getBoundingClientRect().top; });
    return { lado: campos[0].top === campos[1].top, fuera, hoy };
  });
  const ancho = await mide();
  assert.ok(ancho.lado, 'con espacio, fecha y hora van lado a lado');
  assert.deepEqual(ancho.hoy, [true, true, true], 'con espacio, «Hoy» y «Ahora» quedan junto a su control');
  /* El formulario angosto en una ventana ancha: como con el visor abierto o dentro de un recuadro. */
  await p.addStyleTag({ content: '#formulario{max-width:360px}' });
  const angosto = await mide();
  assert.ok(!angosto.lado, 'sin espacio, el renglón se apila aunque la ventana sea ancha');
  assert.deepEqual(angosto.fuera, [], 'nada se sale del formulario');
  await p.addStyleTag({ content: '#formulario{max-width:220px}' });
  const muyAngosto = await mide();
  assert.deepEqual(muyAngosto.fuera, [], 'tampoco en 220 px');
  assert.deepEqual(muyAngosto.hoy, [false, false, false], 'sin espacio, el botón baja de renglón');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('lo que llena el sistema se ve como sugerencia hasta que la persona lo cambia (P236)', async () => {
  const p = await abrePagina(navegador, servidor.url, R193, { contexto: PERFILES.escritorio.contexto });
  const area = p.locator('[data-campo="area"]');
  assert.equal(await area.getAttribute('data-sugerido'), '', 'data-sugerencia en el HTML marca el dato al cargar');
  assert.equal((await area.locator('.sugerencia-nota').textContent()).trim(), 'Sugerencia: revísala. El asunto menciona «tala».', 'con la palabra y el motivo, no solo el color');
  const desc = await p.locator('#area').getAttribute('aria-describedby');
  assert.ok(desc.split(' ').includes(await area.locator('.sugerencia-nota').getAttribute('id')), 'el lector de pantalla la lee con el control');
  const estilo = await p.locator('#area').evaluate((e) => getComputedStyle(e).borderStyle);
  assert.equal(estilo, 'dashed', 'contorno punteado');
  /* En un renglón, el control sugerido y el vecino con ayuda siguen alineados. */
  const alineados = await p.evaluate(() => Math.abs(document.querySelector('#area').getBoundingClientRect().top - document.querySelector('#cargo').getBoundingClientRect().top) < 1);
  assert.ok(alineados, 'la nota no desalinea el renglón');
  await p.selectOption('#area', 'Dirección de Prueba Dos');
  await p.waitForTimeout(50);
  assert.equal(await area.getAttribute('data-sugerido'), null, 'al cambiar el dato, ya es de la persona');
  assert.equal(await area.locator('.sugerencia-nota').count(), 0);
  assert.equal(await p.locator('#area').getAttribute('aria-describedby') || '', (desc.split(' ').filter((x) => !x.startsWith('sugerencia-')).join(' ')), 'se quita también para el lector');
  /* Desde el código de la página, con valor. Acomodar espacios no cuenta como cambio. */
  assert.ok(await p.evaluate(() => FormKit.sugiere('cargo', 'Así venía en su último oficio.', 'Directora de Prueba')));
  assert.equal(await p.inputValue('#cargo'), 'Directora de Prueba');
  await p.focus('#cargo'); await p.locator('#cargo').blur(); await p.waitForTimeout(50);
  assert.ok(await p.evaluate(() => FormKit.sugerido('cargo')), 'entrar y salir del campo no la quita');
  await p.fill('#cargo', 'Subdirectora de Prueba'); await p.waitForTimeout(50);
  assert.ok(!(await p.evaluate(() => FormKit.sugerido('cargo'))), 'escribir otra cosa la quita');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('la hora se elige de una lista cada 15 minutos y «Ahora» toma la más cercana (P237)', async () => {
  const p = await nuevaPagina(navegador, PERFILES.escritorio.contexto);
  /* 10:07 en la Ciudad de México (UTC−6). */
  await p.clock.install({ time: new Date('2026-12-23T16:07:00Z') });
  await p.goto(`${servidor.url}/${R193}`);
  const opciones = await p.locator('#hora_cita option').evaluateAll((o) => o.map((x) => x.value));
  assert.equal(opciones[0], '', 'empieza sin elegir');
  assert.deepEqual(opciones.slice(1, 4), ['08:00', '08:15', '08:30']);
  assert.equal(opciones.at(-1), '20:00');
  assert.equal(opciones.length, 50, '49 horas y la opción vacía');
  await p.locator('[data-campo="hora_cita"] [data-ahora]').click();
  assert.equal(await p.inputValue('#hora_cita'), '10:00', '10:07 → 10:00');
  /* Fuera del horario de la lista no elige un extremo: lo dice. */
  await p.clock.setSystemTime(new Date('2026-12-24T03:00:00Z'));
  await p.selectOption('#hora_cita', '');
  await p.locator('[data-campo="hora_cita"] [data-ahora]').click();
  assert.equal(await p.inputValue('#hora_cita'), '', 'a las 21:00 no la elige');
  await p.clock.runFor(1000); /* el anuncio se escribe con un instante de espera, para que el lector lo note */
  assert.match(await p.locator('[aria-live]').allTextContents().then((t) => t.join(' ')), /no está en la lista/);
  /* El servidor admite las mismas horas: el esquema se calcula con la misma función. */
  const { stdout } = await new Promise((ok, mal) => execFile(process.execPath, ['herramientas/esquema-desde-html.mjs', R193], { cwd: RAIZ }, (e, so, se) => (e ? mal(e) : ok({ stdout: so }))));
  const esquema = JSON.parse(stdout);
  const campo = (esquema.campos || esquema)['hora_cita'];
  assert.equal(campo.tipo, 'select');
  assert.deepEqual(campo.opciones.slice(0, 2), ['08:00', '08:15']);
  assert.equal(campo.opciones.length, 49);
  assert.deepEqual(p.registro || [], [], 'consola limpia');
  await p.context().close();
});

/* ----- 1.9.4, sobre pruebas/paginas/correcciones-194.html: lo que el Sistema de acreditaciones resolvía por su cuenta con la 1.9.3 ----- */
const R194 = 'pruebas/paginas/correcciones-194.html';
const abreVisor194 = async (p) => {
  await p.click('[data-visor-url]');
  await p.waitForFunction(() => document.querySelectorAll('[data-visor-hojas] canvas').length === 2, null, { timeout: 15000 });
};

test('en un diálogo largo, los botones fijos no tapan el campo al que se llega con Tab (P248)', async () => {
  for (const contexto of [PERFILES.movil.contexto, { ...PERFILES.movil.contexto, viewport: { width: 320, height: 568 } }, PERFILES.escritorio.contexto, { viewport: { width: 1280, height: 600 } }]) {
    const p = await abrePagina(navegador, servidor.url, R194, { contexto });
    for (const pie of ['.dialogo-acciones', '.dialogo-cierre']) {
      /* El mismo diálogo, con sus dos botones y con un solo «Cerrar» al pie. */
      if (pie === '.dialogo-cierre') await p.evaluate(() => { const a = document.querySelector('#dlg-largo .dialogo-acciones'); a.className = 'dialogo-cierre'; a.lastElementChild.remove(); });
      await p.click('#abre-largo');
      const tapados = [];
      for (let i = 0; i < 12; i++) {
        await p.keyboard.press('Tab');
        const t = await p.evaluate((sel) => {
          const a = document.activeElement;
          if (!a.matches('#dlg-largo .control')) return null;
          return a.getBoundingClientRect().bottom > document.querySelector(`#dlg-largo ${sel}`).getBoundingClientRect().top + 0.5 ? a.id : '';
        }, pie);
        if (t) tapados.push(t);
        if (await p.evaluate(() => document.activeElement.id === 'dato_8')) break;
      }
      assert.equal(await p.evaluate(() => document.activeElement.id), 'dato_8', 'el recorrido llega al último campo');
      assert.deepEqual(tapados, [], `ningún campo enfocado queda bajo ${pie} a ${contexto.viewport.width}×${contexto.viewport.height}`);
      await p.keyboard.press('Escape');
    }
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('con tres botones apilados o un texto de varios renglones, el campo enfocado tampoco queda tapado (P248)', async () => {
  for (const [width, height] of [[320, 568], [390, 844], [1280, 600]]) {
    for (const botones of [2, 3]) {
      const p = await abrePagina(navegador, servidor.url, R194, { contexto: { viewport: { width, height } } });
      await p.evaluate((n) => {
        if (n === 3) document.querySelector('#dlg-largo .dialogo-acciones').insertAdjacentHTML('afterbegin', '<button type="button" class="btn btn-secundario">Guardar como borrador</button>');
        for (const id of ['dato_4', 'dato_8']) { const c = document.getElementById(id), t = document.createElement('textarea'); t.className = 'control'; t.id = id; t.rows = 4; c.replaceWith(t); }
      }, botones);
      await p.click('#abre-largo');
      const mide = () => p.evaluate(() => {
        const a = document.activeElement, r = a.getBoundingClientRect(), d = document.getElementById('dlg-largo').getBoundingClientRect();
        return { id: a.id, tapa: Math.max(0, Math.round(r.bottom - document.querySelector('#dlg-largo .dialogo-acciones').getBoundingClientRect().top)), arriba: r.top < d.top - 0.5 };
      });
      const mal = [], vistos = [];
      const recorre = async (tecla, hasta) => {
        for (let i = 0; i < 14; i++) {
          await p.keyboard.press(tecla);
          const m = await mide();
          if (/^dato_/.test(m.id)) { vistos.push(m.id); if (m.tapa || m.arriba) mal.push(m); }
          if (m.id === hasta) return;
        }
      };
      await recorre('Tab', 'dato_8');
      await recorre('Shift+Tab', 'dato_1');
      assert.equal(new Set(vistos).size, 8, 'pasa por todos los campos');
      assert.deepEqual(mal, [], `${botones} botones a ${width}×${height}`);
      /* Con el ratón, un control tapado en parte no se corre al pulsarlo: el clic no se pierde. */
      const quieto = await p.evaluate(() => {
        const d = document.getElementById('dlg-largo'), c = document.getElementById('dato_8'), pie = d.querySelector('.dialogo-acciones');
        document.activeElement.blur();
        d.scrollTop = 0; d.scrollTop = c.getBoundingClientRect().top - pie.getBoundingClientRect().top + 20;
        const r = c.getBoundingClientRect();
        return { x: r.left + 20, y: r.top + 10, desplazado: d.scrollTop };
      });
      await p.mouse.move(quieto.x, quieto.y); await p.mouse.down();
      assert.deepEqual(await p.evaluate(() => [document.activeElement.id, document.getElementById('dlg-largo').scrollTop]), ['dato_8', quieto.desplazado], 'al apretar el ratón no se mueve');
      await p.mouse.up();
      assert.deepEqual(p.registro, [], 'consola limpia');
      await p.context().close();
    }
  }
});

test('un toque, un lápiz o un clic sobre un control que apenas asoma sobre el pie del diálogo no se pierde (P248)', async () => {
  for (const [width, height] of [[320, 568], [390, 844]]) {
    const p = await abrePagina(navegador, servidor.url, R194, { contexto: { ...PERFILES.movil.contexto, viewport: { width, height } } });
    const cdp = await p.context().newCDPSession(p);
    await p.evaluate(() => {
      document.querySelector('#dlg-largo .dialogo-acciones').insertAdjacentHTML('afterbegin', '<button type="button" class="btn btn-secundario">Guardar como borrador</button>');
      document.querySelector('#dlg-largo [data-campo="dato_5"]').insertAdjacentHTML('beforebegin', '<p><label class="opcion" id="con-etiqueta"><input type="checkbox"> Con etiqueta</label></p><p><input type="checkbox" id="sola" aria-label="Sola"></p><p><button type="button" class="btn btn-secundario" id="boton">Botón</button></p><details id="plegable"><summary>Plegable</summary><p>Contenido</p></details>');
      window.clics = [];
      document.addEventListener('click', (e) => { const c = e.target.closest('#con-etiqueta,#sola,#boton,#plegable'); if (c && !window.clics.includes(c.id)) window.clics.push(c.id); });
    });
    await p.click('#abre-largo');
    const pulsa = {
      dedo: (x, y) => p.touchscreen.tap(x, y),
      lápiz: async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1, pointerType: 'pen' }); },
      ratón: (x, y) => p.mouse.click(x, y)
    };
    for (const [nombre, toca] of Object.entries(pulsa)) {
      await p.evaluate(() => { window.clics = []; });
      for (const id of ['con-etiqueta', 'sola', 'boton', 'plegable']) {
        const [x, y] = await p.evaluate((i) => {
          const d = document.getElementById('dlg-largo'), c = document.getElementById(i), pie = d.querySelector('.dialogo-acciones');
          document.activeElement.blur();
          d.scrollTop = 0; d.scrollTop = c.getBoundingClientRect().top - pie.getBoundingClientRect().top + 8;
          const r = c.getBoundingClientRect();
          return [r.left + Math.min(12, r.width / 2), r.top + 5];
        }, id);
        await toca(x, y);
        await p.waitForTimeout(50);
      }
      assert.deepEqual(await p.evaluate(() => window.clics), ['con-etiqueta', 'sola', 'boton', 'plegable'], `${nombre} a ${width}×${height}`);
    }
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('al escribir en un texto más alto que el espacio libre, el renglón del cursor no queda bajo tres botones (P248)', async () => {
  const p = await abrePagina(navegador, servidor.url, R194, { contexto: { ...PERFILES.movil.contexto, viewport: { width: 320, height: 568 } } });
  await p.evaluate(() => {
    document.querySelector('#dlg-largo .dialogo-acciones').insertAdjacentHTML('afterbegin', '<button type="button" class="btn btn-secundario">Guardar como borrador</button>');
    const c = document.getElementById('dato_4'), t = document.createElement('textarea'); t.className = 'control'; t.id = 'dato_4'; t.rows = 22; t.style.maxHeight = 'none'; c.replaceWith(t);
  });
  await p.click('#abre-largo');
  await p.focus('#dato_4');
  for (let i = 0; i < 20; i++) await p.keyboard.press('Enter');
  await p.keyboard.type('fin');
  const tapa = await p.evaluate(() => {
    const t = document.getElementById('dato_4'), cs = getComputedStyle(t);
    /* 21 renglones escritos: el borde de abajo del último. */
    const abajo = t.getBoundingClientRect().top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) + 21 * parseFloat(cs.lineHeight) - t.scrollTop;
    return Math.round(abajo - document.querySelector('#dlg-largo .dialogo-acciones').getBoundingClientRect().top);
  });
  assert.ok(tapa <= 0, `el renglón del cursor queda a la vista: ${tapa} px bajo el pie`);
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('FormKit.abreDialogo abre el diálogo de la página con el foco en el título o donde se le pida, nunca en la ✕ (P249)', async () => {
  const p = await abrePagina(navegador, servidor.url, R194, { contexto: PERFILES.escritorio.contexto });
  const foco = () => p.evaluate(() => document.activeElement.id);
  await p.focus('#abre-largo');
  await p.evaluate(() => FormKit.abreDialogo(document.getElementById('dlg-largo')));
  assert.equal(await foco(), 't-largo', 'sin indicar otro, el título');
  await p.keyboard.press('Enter');
  assert.ok(await p.evaluate(() => document.getElementById('dlg-largo').open), 'un Enter de más no lo cierra');
  await p.keyboard.press('Escape');
  assert.equal(await foco(), 'abre-largo', 'al cerrar, el foco vuelve a donde estaba');
  await p.evaluate(() => FormKit.abreDialogo('dlg-largo', { foco: '#dato_1' }));
  assert.equal(await foco(), 'dato_1', 'por id y con un selector');
  await p.keyboard.press('Escape');
  await p.evaluate(() => { const d = document.getElementById('dlg-largo'); FormKit.abreDialogo(d, { foco: d.querySelector('#dato_2') }); });
  assert.equal(await foco(), 'dato_2', 'o con el elemento');
  await p.keyboard.press('Escape');
  await p.evaluate(() => { document.getElementById('dato_1').closest('.campo').hidden = true; FormKit.abreDialogo('dlg-largo', { foco: '#dato_1' }); });
  assert.equal(await foco(), 't-largo', 'si lo pedido no se ve, el título');
  await p.keyboard.press('Escape');
  /* Un diálogo que la página crea después también recibe su ✕, y funciona. */
  await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<dialog class="dialogo" id="dlg-nuevo" aria-labelledby="t-nuevo"><h2 class="titulo-bloque dialogo-titulo" id="t-nuevo">Nuevo</h2></dialog>'); FormKit.abreDialogo('dlg-nuevo'); });
  assert.equal(await foco(), 't-nuevo');
  await p.click('#dlg-nuevo > .dialogo-x');
  assert.equal(await p.evaluate(() => document.getElementById('dlg-nuevo').open), false);
  /* Sin .dialogo-titulo: al encabezado que haya, de cualquier nivel; sin encabezado, al diálogo. Nunca a la ✕, y sin recuadro (P239). */
  for (const [id, contenido, espera] of [['dlg-h4', '<h4 class="dialogo-titulo" id="t-h4">Con h4</h4>', 't-h4'], ['dlg-h3', '<h3 id="t-h3">Sin la clase</h3>', 't-h3'], ['dlg-sin', '<p>Sin encabezado</p>', 'dlg-sin']]) {
    await p.evaluate(([i, c]) => { document.body.insertAdjacentHTML('beforeend', `<dialog class="dialogo" id="${i}" aria-label="Prueba">${c}</dialog>`); }, [id, contenido]);
    await p.focus('#abre-largo');
    await p.keyboard.press('Shift'); /* modo teclado: es cuando se vería el recuadro */
    await p.evaluate((i) => FormKit.abreDialogo(i), id);
    assert.equal(await foco(), espera);
    assert.equal(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'none', `${id}: sin recuadro`);
    await p.keyboard.press('Enter');
    assert.ok(await p.evaluate((i) => document.getElementById(i).open, id), `${id}: un Enter de más no lo cierra`);
    await p.keyboard.press('Escape');
  }
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('«Girar esta hoja» va arriba de la hoja y no tapa el documento (P246)', async () => {
  for (const perfil of [PERFILES.movil, PERFILES.escritorio]) {
    const p = await abrePagina(navegador, servidor.url, R194, { contexto: perfil.contexto });
    await abreVisor194(p);
    const hojas = await p.evaluate(() => [...document.querySelectorAll('.visor-hoja-pdf')].map((f) => {
      const b = f.querySelector('.visor-girar-hoja').getBoundingClientRect(), h = f.querySelector('canvas').getBoundingClientRect(), r = f.getBoundingClientRect();
      return { libre: b.bottom <= h.top, junto: h.top - b.bottom <= 8, dentro: b.top >= r.top && b.right <= r.right + 0.5, mide: b.width >= 44 && b.height >= 44 };
    }));
    assert.deepEqual(hojas, [1, 2].map(() => ({ libre: true, junto: true, dentro: true, mide: true })), perfil.nombre);
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('en un visor angosto bajan los iconos y el nombre del documento se lee completo (P247)', async () => {
  const p = await abrePagina(navegador, servidor.url, R194, { contexto: PERFILES.escritorio.contexto });
  await p.addStyleTag({ content: '.visor[open]{width:450px}' });
  await abreVisor194(p);
  const mide = () => p.evaluate(() => {
    const t = document.querySelector('.visor-titulo'), c = document.querySelector('.visor-controles').getBoundingClientRect(), v = document.querySelector('.visor').getBoundingClientRect();
    return { completo: t.scrollWidth <= t.clientWidth, bajan: c.top >= t.getBoundingClientRect().bottom, fuera: c.right > v.right + 0.5 };
  });
  assert.deepEqual(await mide(), { completo: true, bajan: true, fuera: false });
  await p.addStyleTag({ content: '.visor-area{display:block}.visor[open]{width:900px}' });
  assert.deepEqual(await mide(), { completo: true, bajan: false, fuera: false }, 'con lugar, todo en un renglón');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('etiqueta, ayuda, control y error solo se acomodan en filas dentro de un renglón de campos (P250)', async () => {
  const p = await abrePagina(navegador, servidor.url, R194, { contexto: PERFILES.escritorio.contexto });
  const filas = await p.evaluate(() => {
    const piezas = '<p class="ayuda">Ayuda</p><span class="etiqueta">Etiqueta</span><input class="control" aria-label="Control"><div class="select"></div><div class="control-grupo"></div><p class="err"></p>';
    const lee = (raiz) => [...raiz.children].map((e) => getComputedStyle(e).gridRowStart);
    const propia = document.createElement('div'); propia.style.display = 'grid'; propia.innerHTML = piezas;
    const fila = document.createElement('div'); fila.className = 'fila'; fila.innerHTML = `<div class="campo">${piezas}</div>`;
    document.querySelector('main').append(propia, fila);
    return { propia: lee(propia), fila: lee(fila.firstElementChild) };
  });
  assert.deepEqual(filas.propia, Array(6).fill('auto'), 'en la rejilla de un sistema, cada pieza queda en su orden');
  assert.deepEqual(filas.fila, ['2', '1', '3', '3', '3', '5'], 'en .fila, cada una en la suya');
  await p.context().close();
});

test('en la revisión, el título de cada sección va en una franja que lo distingue de sus datos (P238)', async () => {
  for (const perfil of [PERFILES.movil, PERFILES.escritorio]) {
    const p = await abrePlantilla(navegador, servidor.url, { contexto: perfil.contexto });
    const r = await p.evaluate(() => {
      const color = (v) => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
      const lugar = document.createElement('div');
      lugar.innerHTML = '<section class="rev-bloque"><div class="rev-titulo"><h3 class="rev-rotulo">Trámite</h3><button type="button" class="btn-enlace">Editar</button></div><dl class="rev-datos"><dt class="rev-dato-etq">Curso</dt><dd class="rev-dato-valor">Poda</dd></dl></section>';
      document.querySelector('form').append(lugar);
      const t = getComputedStyle(lugar.querySelector('.rev-titulo')), h = getComputedStyle(lugar.querySelector('.rev-rotulo')), v = getComputedStyle(lugar.querySelector('.rev-dato-valor'));
      return { fondo: t.backgroundColor === color('--guinda-cl'), rotulo: h.color === color('--guinda'), peso: Number(h.fontWeight) >= Number(v.fontWeight) && Number(h.fontWeight) >= 700 };
    });
    assert.deepEqual(r, { fondo: true, rotulo: true, peso: true }, perfil.nombre);
    await p.context().close();
  }
});

test('un título que recibe el foco por programa no lleva recuadro; los controles sí (P239)', async () => {
  const p = await abrePagina(navegador, servidor.url, R194, { contexto: PERFILES.escritorio.contexto });
  await p.keyboard.press('Tab');
  const anillo = () => p.evaluate(() => { const e = document.activeElement; return { es: e.tagName, visible: e.matches(':focus-visible'), estilo: getComputedStyle(e).outlineStyle }; });
  assert.deepEqual(await anillo(), { es: 'BUTTON', visible: true, estilo: 'solid' });
  await p.evaluate(() => document.querySelector('h1').focus());
  assert.deepEqual(await anillo(), { es: 'H1', visible: true, estilo: 'none' }, 'el foco sí llega: el lector de pantalla lo anuncia');
  await p.context().close();
});

test('confirmación escrita en un formulario: el botón espera la palabra y se comprueba otra vez al enviar y en el servidor (P240)', async () => {
  const p = await abrePagina(navegador, servidor.url, R194, { contexto: PERFILES.escritorio.contexto });
  await p.click('#abre-palabra');
  const boton = p.locator('#palabra [data-accion="enviar"]');
  const inactivo = () => boton.getAttribute('aria-disabled');
  const error = () => p.locator('[data-campo="confirmacion"] .err').textContent().then((t) => t.trim());
  assert.equal(await inactivo(), 'true', 'al abrir, espera la palabra');
  await p.fill('#motivo', 'Motivo de prueba');
  await boton.click({ force: true });
  assert.equal(await p.evaluate(() => window.envios || 0), 0, 'sin la palabra no envía');
  assert.match(await error(), /Escribe CANCELAR para confirmar\./, 'y dice qué falta, junto al campo');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'confirmacion');
  await p.keyboard.type('cancela'); await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => window.envios || 0), 0, 'Enter tampoco se la salta');
  assert.equal(await inactivo(), 'true');
  await p.keyboard.type('r ');
  assert.notEqual(await inactivo(), 'true', 'minúsculas y espacios no cuentan');
  /* Quien quite el atributo a mano no se salta la comprobación del envío. */
  await p.fill('#confirmacion', 'otra');
  await boton.evaluate((b) => { b.removeAttribute('aria-disabled'); });
  await boton.click({ force: true });
  assert.equal(await p.evaluate(() => window.envios || 0), 0, 'el envío la comprueba otra vez');
  await p.fill('#confirmacion', 'cancelar');
  await boton.click({ force: true });
  await p.waitForFunction(() => window.envios === 1 && !document.querySelector('#palabra [aria-busy]'));
  assert.equal(await p.evaluate(() => window.ultimo.confirmacion), 'CANCELAR');
  assert.notEqual(await inactivo(), 'true', 'tras un rechazo, con la palabra escrita, se puede reintentar');
  /* La palabra puesta por código, sin evento: el primer clic ya envía. */
  await p.evaluate(() => { const c = document.getElementById('confirmacion'); c.value = ''; c.dispatchEvent(new Event('input', { bubbles: true })); c.value = 'CANCELAR'; });
  assert.equal(await inactivo(), 'true');
  await boton.click({ force: true });
  await p.waitForFunction(() => window.envios === 2 && !document.querySelector('#palabra [aria-busy]'));
  await p.evaluate(() => document.getElementById('palabra').reset());
  await p.waitForTimeout(50);
  assert.equal(await inactivo(), 'true', 'al vaciar el formulario vuelve a esperar');
  /* El servidor repite la revisión con el esquema de la página. */
  const { stdout } = await new Promise((ok, mal) => execFile(process.execPath, ['herramientas/esquema-desde-html.mjs', R194], { cwd: RAIZ }, (e, so, se) => (e ? mal(e) : ok({ stdout: so }))));
  const { validaPayload } = await import('../codigo/servidor/validar.mjs');
  const esquema = JSON.parse(stdout);
  const revisa = (confirmacion) => validaPayload({ datos: { motivo: 'Motivo de prueba', confirmacion }, meta: {} }, esquema).errores.map((e) => e.campo);
  assert.deepEqual(revisa('cancelar'), []);
  assert.deepEqual(revisa('otra'), ['confirmacion']);
  assert.deepEqual(revisa(''), ['confirmacion']);
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('confirmación escrita en FormKit.confirma, de tú y de usted (P240)', async () => {
  for (const perfil of [PERFILES.movil, PERFILES.escritorio]) {
    const p = await abrePagina(navegador, servidor.url, R194, { contexto: perfil.contexto });
    const pide = () => p.evaluate(() => { window.r = undefined; FormKit.confirma(document.getElementById('abre-palabra'), { titulo: '¿Bloquear la cuenta de prueba?', irreversible: true, si: 'Bloquear cuenta', peligro: true, palabra: 'bloquear' }).then((x) => { window.r = x; }); });
    const d = p.locator('dialog.dialogo-confirma'), si = d.locator('[data-r="si"]'), campo = d.getByLabel('Para confirmar, escribe BLOQUEAR');
    await pide();
    assert.equal(await p.evaluate(() => document.activeElement.dataset.r), 'no', 'el foco sigue en la salida segura');
    assert.equal(await si.getAttribute('aria-disabled'), 'true');
    await si.click({ force: true }); /* Playwright espera a que un aria-disabled se active; la persona sí lo pulsa */
    assert.equal(await p.evaluate(() => window.r), undefined, 'sin la palabra no actúa');
    assert.equal(await campo.getAttribute('aria-invalid'), 'true');
    assert.match(await d.locator('.err').textContent(), /Escribe BLOQUEAR para confirmar\./);
    assert.ok(await campo.evaluate((c) => c === document.activeElement), 'y lleva al campo');
    await campo.fill('bloquear');
    assert.equal(await si.getAttribute('aria-disabled'), 'false');
    assert.equal(await campo.getAttribute('aria-invalid'), null, 'el error se quita al corregir');
    await si.click();
    assert.equal(await p.evaluate(() => window.r), true);
    await pide();
    await d.getByRole('button', { name: 'Volver sin cambios' }).click();
    assert.equal(await p.evaluate(() => window.r), false, 'volver no pide la palabra');
    await p.evaluate(() => Object.assign(FormKit.config.mensajes, { palabraEtiqueta: 'Para confirmar, escriba {palabra}', fmtPalabra: 'Escriba {palabra} para confirmar.' }));
    await pide();
    await d.getByLabel('Para confirmar, escriba BLOQUEAR').waitFor();
    await d.locator('.dialogo-x').click();
    assert.equal(await p.evaluate(() => window.r), false);
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

/* 1.9.5 · Las más usadas, arriba de la lista (P251). */
const R195 = 'pruebas/paginas/correcciones-195.html';

test('las más usadas van arriba de la lista con búsqueda y la lista completa sigue en su orden (P251)', async () => {
  for (const perfil of [PERFILES.movil, PERFILES.escritorio]) {
    const p = await abrePagina(navegador, servidor.url, R195, { contexto: perfil.contexto });
    const campo = p.locator('[data-campo="area"]'), entrada = p.locator('#area');
    await entrada.click();
    const grupos = campo.getByRole('group');
    assert.deepEqual(await grupos.evaluateAll((l) => l.map((g) => g.getAttribute('aria-label'))), ['Las más usadas', 'Toda la lista']);
    /* De más a menos usos; con los mismos, en el orden de la lista; sin la que ya no está ni la de un solo uso. */
    assert.deepEqual(await grupos.nth(0).getByRole('option').allTextContents(), ['Área de Prueba G', 'Área de Prueba C', 'Área de Prueba K']);
    assert.deepEqual(await grupos.nth(1).getByRole('option').allTextContents(), 'ABCDEFGH'.split('').map((l) => `Área de Prueba ${l}`), 'la lista completa no cambia de orden ni pierde lugares');
    assert.equal(await entrada.inputValue(), '', 'ninguna queda elegida');
    assert.equal(await campo.locator('[aria-selected="true"]').count(), 0);
    await p.waitForFunction(() => [...document.querySelectorAll('[aria-live]')].some((e) => e.textContent.includes('8 resultados disponibles. Al inicio: Las más usadas.')));
    const ids = await campo.getByRole('option').evaluateAll((l) => l.map((o) => o.id));
    assert.equal(new Set(ids).size, ids.length, 'los identificadores no se repiten');
    await p.addScriptTag({ path: resolve(RAIZ, 'vendor/axe-core/axe.min.js') });
    assert.deepEqual(await p.evaluate(async () => (await window.axe.run(document.querySelector('[data-campo="area"]'))).violations.map((v) => v.id)), [], 'axe-core con la lista abierta');
    /* Al escribir, sólo los resultados. */
    await entrada.fill('prueba c');
    assert.equal(await grupos.count(), 0);
    assert.deepEqual(await campo.getByRole('option').allTextContents(), ['Área de Prueba C']);
    /* Con el teclado, la segunda del grupo; viaja una sola vez, con su clave. */
    await entrada.fill('');
    await entrada.press('ArrowDown'); await entrada.press('ArrowDown');
    assert.equal(await campo.locator('[aria-selected="true"]').textContent(), 'Área de Prueba C');
    await entrada.press('Enter');
    assert.equal(await entrada.inputValue(), 'Área de Prueba C');
    /* Con el ratón o el dedo, una de la lista completa. */
    await entrada.fill('');
    await grupos.nth(1).getByRole('option', { name: 'Área de Prueba B' }).click();
    assert.equal(await entrada.inputValue(), 'Área de Prueba B');
    await p.getByRole('button', { name: 'Registrar' }).click();
    await p.waitForFunction(() => window.envios === 1);
    const enviado = await p.evaluate(() => window.ultimo);
    assert.equal(enviado.claves.area, 'AP2');
    assert.ok(!JSON.stringify(enviado).includes('AP7'), 'el uso no viaja en el envío');
    assert.equal(await p.evaluate(() => Object.keys(localStorage).filter((k) => /usad/i.test(k)).length), 0, 'ni se guarda en el dispositivo');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('las más usadas no salen donde no se activan, en listas cortas ni sin uso (P251)', async () => {
  const p = await abrePagina(navegador, servidor.url, R195, { contexto: PERFILES.escritorio.contexto });
  for (const id of ['area_sin', 'corta']) {
    await p.locator(`#${id}`).click();
    assert.ok(await p.locator(`[data-campo="${id}"]`).getByRole('option').count() > 0);
    assert.equal(await p.locator(`[data-campo="${id}"]`).getByRole('group').count(), 0, id);
    await p.keyboard.press('Escape');
  }
  /* Una persona que empieza: la lista de siempre. El uso que llega después se ve al abrirla. */
  await p.evaluate(() => { window.FORMKIT_MAS_USADAS = undefined; FormKit.masUsadas.recarga(); });
  await p.locator('#area').click();
  assert.equal(await p.getByRole('group').count(), 0);
  assert.equal(await p.locator('optgroup').count(), 0, 'también en los select');
  await p.keyboard.press('Escape');
  await p.evaluate(() => { window.FORMKIT_MAS_USADAS = { area: { AP4: 2 }, mes: ['Marzo'] }; FormKit.masUsadas.recarga(); });
  await p.locator('#area').click();
  assert.deepEqual(await p.getByRole('group').nth(0).getByRole('option').allTextContents(), ['Área de Prueba D']);
  assert.deepEqual(await p.locator('#mes optgroup option').allTextContents(), ['Marzo']);
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('las más usadas en un select y en una cascada: no eligen nada y siguen ahí al cambiar la lista (P251)', async () => {
  const p = await abrePagina(navegador, servidor.url, R195, { contexto: PERFILES.escritorio.contexto });
  const ve = (id) => p.locator(`#${id}`).evaluate((s) => ({ valor: s.value, primera: s.options[0].value, grupo: [...s.querySelectorAll('optgroup')].map((g) => [g.label, [...g.children].map((o) => o.textContent)]), resto: [...s.children].filter((x) => x.tagName === 'OPTION').map((o) => o.textContent) }));
  assert.deepEqual(await ve('mes'), { valor: '', primera: '', grupo: [['Los más usados', ['Diciembre', 'Enero']]], resto: ['Elige uno', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Diciembre'] });
  const antes = await ve('alcaldia');
  assert.equal(antes.valor, '');
  assert.deepEqual(antes.grupo, [['Las más usadas', ['Iztapalapa', 'Tlalpan']]]);
  assert.equal(antes.resto.length, 7, 'las seis alcaldías de ejemplo siguen en su orden');
  /* Al elegir, la cascada rehace la lista: el grupo sigue, una sola vez, y lo elegido no cambia. */
  for (const a of ['Tlalpan', 'Coyoacán']) {
    await p.selectOption('#alcaldia', a);
    await p.waitForTimeout(50);
    const ya = await ve('alcaldia');
    assert.equal(ya.valor, a);
    assert.deepEqual(ya.grupo, antes.grupo);
    assert.deepEqual(ya.resto, antes.resto);
    assert.equal(await p.locator('#colonia').isEnabled(), true);
  }
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

/* 1.9.6 · Un aviso siempre se ve (P252). */
const R196 = 'pruebas/paginas/correcciones-196.html';
const PERFILES_196 = [PERFILES.movil.contexto, { ...PERFILES.movil.contexto, viewport: { width: 320, height: 568 } }, PERFILES.escritorio.contexto];
const dentro = async (l, que) => {
  const c = await l.evaluate((e) => { const r = e.getBoundingClientRect(); return { arriba: r.top, abajo: innerHeight - r.bottom, izq: r.left, der: document.documentElement.clientWidth - r.right }; });
  for (const [lado, v] of Object.entries(c)) assert.ok(v >= -1, `${que}: se sale por ${lado} (${Math.round(v)})`);
  return c;
};

test('en teléfono los diálogos van al centro, no pegados al borde de abajo (P252)', async () => {
  for (const contexto of PERFILES_196) {
    const p = await abrePagina(navegador, servidor.url, R196, { contexto });
    const r = p.evaluate(() => FormKit.confirma(null, { titulo: '¿Quitar el registro de prueba?', si: 'Quitar registro', peligro: true }));
    const d = p.locator('dialog[open]');
    await d.waitFor();
    const c = await dentro(d, 'diálogo');
    assert.ok(Math.abs(c.arriba - c.abajo) < 3 && Math.abs(c.izq - c.der) < 3, `al centro: ${JSON.stringify(c)}`);
    assert.ok(c.abajo > 16, 'no toca el borde de abajo');
    await d.locator('.dialogo-x').click();
    assert.equal(await r, false);
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('si un aviso quedó fuera de la pantalla, la página va hasta él sin mover el foco (P252)', async () => {
  for (const contexto of PERFILES_196) {
    const p = await abrePagina(navegador, servidor.url, R196, { contexto });
    for (const [que, id] of [['anuncia', '#nota'], ['aviso', '#lugar .aviso']]) {
      await p.evaluate(() => { document.querySelector('#dato_1').focus(); scrollTo(0, 0); });
      await p.evaluate((q) => { if (q === 'anuncia') FormKit.anuncia('Solo se admiten 3 archivos.', { visible: document.querySelector('#nota') }); else FormKit.aviso(document.querySelector('#lugar'), { tono: 'advertencia', texto: 'La descarga no terminó. Inténtalo de nuevo.' }); }, que);
      await p.waitForTimeout(200);
      await dentro(p.locator(id), que);
      assert.equal(await p.evaluate(() => document.activeElement.id), 'dato_1', `${que}: el foco se queda`);
    }
    /* A la vista no se mueve la página. */
    const antes = await p.evaluate(() => scrollY);
    await p.evaluate(() => FormKit.aviso(document.querySelector('#lugar'), { tono: 'ok', texto: 'Listo.' }));
    await p.waitForTimeout(200);
    assert.ok(Math.abs(await p.evaluate(() => scrollY) - antes) < 40, 'si ya se ve, la página no salta');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('el aviso que llega solo queda fijo arriba, no quita el cursor ni tapa el campo, y se puede quitar (P252)', async () => {
  for (const contexto of PERFILES_196) {
    const p = await abrePagina(navegador, servidor.url, R196, { contexto });
    await p.evaluate(() => { const c = document.querySelector('#dato_2'); c.focus(); c.scrollIntoView({ block: 'start' }); });
    await p.keyboard.type('Escribo ');
    await p.evaluate(() => FormKit.aviso(document.querySelector('#formulario'), { tono: 'advertencia', texto: 'Este formulario está abierto en otra pestaña.', llega: true }));
    await p.waitForTimeout(250);
    await p.keyboard.type('sin parar');
    const a = p.locator('.aviso-llega'), campo = p.locator('#dato_2');
    const c = await dentro(a, 'aviso que llega');
    assert.ok(c.arriba < 40, `va arriba: ${c.arriba}`);
    assert.equal(await campo.inputValue(), 'Escribo sin parar', 'no quita el cursor');
    assert.ok((await campo.boundingBox()).y >= (await a.boundingBox()).y + (await a.boundingBox()).height, 'no tapa el campo');
    const x = a.getByRole('button', { name: 'Quitar aviso' });
    const caja = await x.boundingBox();
    assert.ok(caja.width >= 44 && caja.height >= 44, 'la ✕ mide 44 px');
    await x.focus();
    await p.keyboard.press('Enter');
    assert.equal(await a.count(), 0);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'dato_2', 'el foco vuelve a donde estaba');
    assert.equal(await p.evaluate(() => document.documentElement.style.scrollPaddingTop), '');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

/* ----- 1.9.7 · Los pasos con el estilo del SIGO (P253) ----- */
test('cada paso dice su estado con palabra, icono y color, y la línea hecha se pinta de verde (P253)', async () => {
  for (const contexto of [PERFILES.escritorio.contexto, PERFILES.movil.contexto]) {
    const p = await abrePlantilla(navegador, servidor.url, { contexto });
    await llenaSolicitud(p);
    await continuar(p);
    const pasos = await p.locator('.pasos-btn').evaluateAll((bs) => {
      const verde = getComputedStyle(document.documentElement).getPropertyValue('--ok').trim();
      const muestra = document.body.appendChild(document.createElement('i')); muestra.style.color = verde;
      const rgb = getComputedStyle(muestra).color; muestra.remove();
      return bs.map((b) => {
        const bol = b.querySelector('.pasos-bolita');
        return {
          palabra: b.querySelector('.pasos-estado').textContent, nombre: b.getAttribute('aria-label'),
          relleno: getComputedStyle(bol).backgroundColor === rgb, anillo: getComputedStyle(bol).backgroundImage.includes('conic-gradient'),
          palomita: getComputedStyle(b.querySelector('.pasos-hecho')).display !== 'none', numero: getComputedStyle(b.querySelector('.pasos-num')).display !== 'none',
          linea: getComputedStyle(b.parentElement, '::before').backgroundColor === rgb
        };
      });
    });
    assert.deepEqual(pasos.map((x) => x.palabra), ['Hecho', 'En curso', 'Pendiente', 'Pendiente']);
    assert.ok(pasos.every((x) => x.nombre.endsWith(`, ${x.palabra}`)), 'el nombre accesible dice lo mismo que se ve');
    assert.deepEqual(pasos.map((x) => x.relleno), [true, false, false, false], 'solo lo hecho va relleno de verde');
    assert.deepEqual(pasos.map((x) => x.anillo), [false, true, false, false], 'solo el paso actual lleva anillo');
    assert.deepEqual(pasos.map((x) => x.palomita), [true, false, false, false]);
    assert.deepEqual(pasos.map((x) => x.numero), [false, true, true, true]);
    assert.deepEqual(pasos.map((x) => x.linea), [false, true, false, false], 'la línea verde llega hasta el paso actual');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

test('un correo largo no ensancha el aviso de privacidad en teléfono (P254)', async () => {
  const p = await abrePlantilla(navegador, servidor.url, { contexto: { viewport: { width: 320, height: 700 } } });
  const sobra = await p.evaluate(() => {
    const d = document.querySelector('#dialogo-privacidad');
    d.querySelector('.priv-parrafo').textContent = 'Escribe a unidad.de.transparencia.de.ejemplo@dependencia.ejemplo.local para ejercer tus derechos.';
    d.showModal();
    return d.scrollWidth - d.clientWidth;
  });
  assert.ok(sobra <= 0, `la ventana no se desplaza de lado: sobran ${sobra} px`);
  await p.context().close();
});

/* 1.9.8 · Lo escondido no se guarda ni se envía (P255) y el nombre de una lista nunca se aplasta (P256). */
const R198 = 'pruebas/paginas/correcciones-198.html';
const borrador198 = (p) => p.evaluate(() => JSON.parse(FormKit.almacen.lee('prueba-198') || 'null'));

test('lo que esconde una respuesta sigue en pantalla al regresar, pero no va al envío ni al borrador (P255)', async () => {
  const p = await abrePagina(navegador, servidor.url, R198, { contexto: PERFILES.escritorio.contexto });
  await p.fill('#numero', 'PRUEBA/1');
  await p.waitForTimeout(900);
  assert.equal((await borrador198(p)).datos.numero, 'PRUEBA/1', 'a la vista, sí se guarda');
  await p.check('#sin_numero');
  assert.equal(await p.locator('#numero').isVisible(), false);
  await p.waitForTimeout(900);
  assert.ok(!('numero' in (await borrador198(p)).datos), 'escondido, sale del borrador');
  assert.ok(!('numero' in await p.evaluate(() => FormKit.formulario(document.querySelector('form')).payload().datos)), 'y no se envía');
  await p.uncheck('#sin_numero');
  assert.equal(await p.inputValue('#numero'), 'PRUEBA/1', 'un clic por error no pierde lo escrito');
  /* Al volver con el borrador, lo que estaba escondido no regresa; tampoco si lo trae un borrador anterior. */
  await p.check('#sin_numero');
  await p.waitForTimeout(900);
  /* Se escribe al cargar, no antes: al salir, la página vuelve a guardar su propio borrador. */
  await p.addInitScript(() => { for (const k of Object.keys(localStorage)) if (k.includes('prueba-198')) { const b = JSON.parse(localStorage.getItem(k)); if (b && b.datos) { b.datos.numero = 'VIEJO/1'; localStorage.setItem(k, JSON.stringify(b)); } } });
  await p.reload();
  await p.waitForSelector('form[data-formkit="listo"]');
  assert.equal(await p.isChecked('#sin_numero'), true, 'la respuesta sí vuelve');
  await p.uncheck('#sin_numero');
  assert.equal(await p.inputValue('#numero'), '', 'lo escondido no vuelve');
  assert.deepEqual(p.registro, [], 'consola limpia');
  await p.context().close();
});

test('en una lista con detalles largos el nombre se lee completo y nada se sale (P256)', async () => {
  for (const contexto of PERFILES_196) {
    const p = await abrePagina(navegador, servidor.url, R198, { contexto });
    await p.click('#persona');
    const filas = await p.locator('.combo-opcion').evaluateAll((l) => l.map((f) => {
      const n = f.querySelector('.combo-nombre').getBoundingClientRect(), d = f.querySelector('.combo-detalle').getBoundingClientRect(), c = f.getBoundingClientRect();
      return { nombre: n.height, detalle: Math.round(d.right - c.right), abajo: d.top >= n.bottom - 1 };
    }));
    assert.equal(filas.length, 2);
    for (const f of filas) { assert.ok(f.nombre < 50, `el nombre mide ${f.nombre} px de alto`); assert.ok(f.detalle <= 0, 'el detalle no se sale'); }
    assert.equal(filas[1].abajo, true, 'lo largo baja al siguiente renglón');
    assert.deepEqual(p.registro, [], 'consola limpia');
    await p.context().close();
  }
});

/* 1.10.2 · En Safari la caja de la lista crecía con el texto elegido y sacaba la página de la pantalla (P257).
   Estas pruebas corren en Chromium, donde no crece: se comprueba el límite que lo impide. */
test('la lista desplegable tiene límite de ancho y cabe en la pantalla con un nombre largo (P257)', async () => {
  const p = await abrePlantilla(navegador, servidor.url, { contexto: { viewport: { width: 320, height: 700 } } });
  const r = await p.evaluate(() => {
    const caja = document.querySelector('.select'), lista = caja.querySelector('select');
    for (let e = caja; e; e = e.parentElement) e.hidden = false;
    lista.add(new Option('Espectáculo público, feria o evento masivo con un nombre muy largo', 'largo'));
    lista.value = 'largo';
    const s = getComputedStyle(caja);
    return { min: s.minWidth, max: s.maxWidth, sobra: caja.getBoundingClientRect().right - innerWidth };
  });
  assert.deepEqual([r.min, r.max], ['0px', '100%']);
  assert.ok(r.sobra <= 0, `la lista no se sale: sobran ${r.sobra} px`);
  await p.context().close();
});

/* 1.10.3 · Safari no va hasta lo recién mostrado si no se mide antes de enfocarlo (P258). En Chromium no falla: se
   comprueba que el título del paso y el resumen de errores se midan justo antes de recibir el foco. */
test('lo recién mostrado se mide antes de recibir el foco: resumen de errores y título del paso (P258)', async () => {
  const p = await abrePlantilla(navegador, servidor.url);
  const r = await p.evaluate(() => {
    const medidos = new Set(), enfocados = [];
    const mide = Element.prototype.getBoundingClientRect, foco = HTMLElement.prototype.focus;
    Element.prototype.getBoundingClientRect = function () { medidos.add(this); return mide.call(this); };
    HTMLElement.prototype.focus = function (o) { enfocados.push([this.classList[0], medidos.has(this)]); return foco.call(this, o); };
    document.querySelector('section[data-paso]:not([hidden]) [data-accion="siguiente"]').click();
    for (const c of document.querySelectorAll('section[data-paso]:not([hidden]) [data-campo]')) c.remove(); // sin campos, el paso avanza
    FormKit.pasos.ir(1);
    return enfocados;
  });
  assert.deepEqual(r, [['resumen-errores', true], ['titulo-paso', true]]);
  await p.context().close();
});

/* Como Safari al enviar desde abajo de una página larga: el foco no mueve la página. */
test('si el foco no lleva la página hasta lo recién mostrado, FormKit.enfoca lo trae; con preventScroll o si la persona ya se desplazó, no (P258)', async () => {
  const p = await abrePlantilla(navegador, servidor.url);
  const r = await p.evaluate(async () => {
    const foco = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function () { return foco.call(this, { preventScroll: true }); };
    const t = document.createElement('h2'); t.tabIndex = -1; t.textContent = 'Recibimos tu solicitud'; document.body.prepend(t);
    document.body.style.minHeight = '4000px';
    const seVe = async (o, sigue) => { t.blur(); scrollTo(0, 3000); FormKit.enfoca(t, o); if (sigue) scrollTo(0, 3000); await new Promise((l) => requestAnimationFrame(() => requestAnimationFrame(l))); const c = t.getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight; };
    return [await seVe(), await seVe({ preventScroll: true }), await seVe(undefined, true)];
  });
  assert.deepEqual(r, [true, false, false]);
  await p.context().close();
});

test('en una tabla de computadora la etiqueta de estado mide al menos lo que su texto (P259)', async () => {
  for (const [perfil, minimo] of [[PERFILES.escritorio, 'max-content'], [PERFILES.movil, 'auto']]) {
    const p = await abreGuia(perfil);
    const m = await p.evaluate(() => { const t = document.createElement('table'); t.className = 'tabla'; t.innerHTML = '<tr><td><span class="estado">Emitida · por entregar</span></td></tr>'; document.body.append(t); return getComputedStyle(t.querySelector('.estado')).minWidth; });
    assert.equal(m, minimo, perfil.nombre);
    await p.context().close();
  }
});

/* Chromium no repone las casillas al recargar: se marcan antes de que arranque el formulario, como hace Firefox. */
test('las casillas que se contestan en cada visita no quedan marcadas al recargar (P260)', async () => {
  const p = await abrePlantilla(navegador, servidor.url);
  await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { for (const c of document.querySelectorAll('input[type="checkbox"]')) c.checked = true; window.repuestas = document.querySelectorAll('[data-sin-borrador] input:checked').length; }, true));
  await p.reload();
  const r = await p.evaluate(() => [window.repuestas, ...[...document.querySelectorAll('[data-sin-borrador] input[type="checkbox"]')].map((c) => c.checked)]);
  assert.deepEqual(r, [2, false, false]);
  await p.context().close();
});
