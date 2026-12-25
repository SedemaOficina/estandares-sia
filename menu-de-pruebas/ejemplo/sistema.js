/* sistema.js · Sistema de ejemplo: préstamo de herramienta para huertos. Todo es ficticio.

   Del menú de pruebas solo conoce dos cosas, y funciona igual sin él:
   · servicio() pregunta cómo debe responder el envío simulado;
   · ir() avisa a qué pantalla se movió la persona. */
const Sistema = (() => {
  'use strict';
  const HERRAMIENTAS = ['Pala', 'Bieldo', 'Carretilla', 'Tijeras de poda', 'Regadera'];
  const LLAVE = 'ejemplo-huertos';
  /* Una solicitud por situación: con cuáles arranca depende del caso de prueba o, sin él, son todas. */
  const EJEMPLO = [
    { folio: 'H-001', quien: 'solicita', huerto: 'Huerto Las Pruebas', herramienta: 'Carretilla', estado: 'En revisión' },
    { folio: 'H-002', quien: 'solicita', huerto: 'Huerto Ficticio Norte', herramienta: 'Pala', estado: 'Con observaciones', nota: 'Falta decir cuántos días la necesitas.' },
    { folio: 'H-003', quien: 'solicita', huerto: 'Huerto Ejemplo Sur', herramienta: 'Bieldo', estado: 'Por entregar' },
    { folio: 'H-004', quien: 'solicita', huerto: 'Huerto de Muestra', herramienta: 'Regadera', estado: 'Prestada', vence: 'ayer' }
  ];
  let quien = 'publico'; let solicitudes = []; let pantalla = 'inicio'; let deCaso = false;
  const main = document.getElementById('contenido');
  const lee = () => { try { return JSON.parse(sessionStorage.getItem(LLAVE)); } catch (e) { return null; } };
  const guarda = () => { if (!deCaso) try { sessionStorage.setItem(LLAVE, JSON.stringify(solicitudes)); } catch (e) { /* sin almacén */ } };
  const limpio = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* El servicio simulado. En el sistema real esta función llama al servidor y no sabe nada de pruebas. */
  async function servicio(hace) {
    const respuesta = window.MenuPruebas ? MenuPruebas.estado().respuesta : 'normal';
    await new Promise((listo) => setTimeout(listo, respuesta === 'lento' ? 4000 : 150));
    if (respuesta === 'falla') throw new Error('Sin respuesta del servidor');
    hace(); guarda();
  }

  const renglon = (s, boton) => `<li class="renglon"><p><b>${s.folio}</b> · ${limpio(s.herramienta)}<br>${limpio(s.huerto)}</p><p class="estado">${s.estado}${s.vence ? ` · venció ${s.vence}` : ''}</p>${boton || ''}</li>`;
  const renglones = (cuales, vacio, boton) => (cuales.length ? `<ul class="renglones">${cuales.map((s) => renglon(s, boton && boton(s))).join('')}</ul>` : `<p>${vacio}</p>`);
  const con = (...estados) => solicitudes.filter((s) => estados.includes(s.estado));
  const btn = (accion, texto, clase = 'btn-secundario', folio = '') => `<button type="button" class="btn ${clase}" data-hace="${accion}" data-folio="${folio}">${texto}</button>`;

  const PANTALLAS = {
    inicio: () => ['Pide herramienta para tu huerto', `<p>El préstamo dura hasta 15 días y no tiene costo.</p>${btn('ir:nueva', 'Pedir herramienta', 'btn-primario')}`],
    nueva: () => ['Nueva solicitud', `<form novalidate>
      <div class="campo"><label class="etiqueta" for="huerto">Nombre del huerto <span class="marca-oblig" aria-hidden="true">*</span></label><input class="control" id="huerto" required autocomplete="off"></div>
      <div class="campo"><label class="etiqueta" for="herramienta">Herramienta <span class="marca-oblig" aria-hidden="true">*</span></label><div class="select"><select class="control control-select" id="herramienta" required><option value="">Elige una</option>${HERRAMIENTAS.map((h) => `<option>${h}</option>`).join('')}</select></div></div>
      <div data-aviso role="alert"></div><button class="btn btn-primario">Enviar solicitud</button></form>`],
    mias: () => ['Mis solicitudes', renglones(solicitudes.filter((s) => s.quien === quien), 'Todavía no tienes solicitudes.', (s) => (s.estado === 'Con observaciones' ? `<p class="aviso aviso-advertencia">${limpio(s.nota)}</p>${btn('reenviar', 'Corregir y reenviar', 'btn-primario', s.folio)}` : '')) + btn('ir:nueva', 'Pedir herramienta')],
    bandeja: () => ['Solicitudes por revisar', renglones(con('En revisión'), 'No hay solicitudes por revisar.', (s) => btn('abrir', `Revisar ${s.folio}`, 'btn-secundario', s.folio))],
    revisar: () => { const s = con('En revisión')[0]; return ['Revisar solicitud', s ? `<ul class="renglones">${renglon(s)}</ul><div class="acciones">${btn('observar', 'Pedir una corrección', 'btn-secundario', s.folio)}${btn('aprobar', 'Aprobar', 'btn-confirma', s.folio)}</div>` : `<p>No hay solicitudes por revisar.</p>${btn('ir:bandeja', 'Volver a la lista')}`]; },
    entregas: () => ['Entregas y devoluciones', renglones(con('Por entregar', 'Prestada'), 'No hay nada por entregar ni por devolver.', (s) => (s.estado === 'Prestada' ? btn('recibir', 'Registrar devolución', 'btn-secundario', s.folio) : btn('entregar', 'Registrar entrega', 'btn-secundario', s.folio)))],
    catalogo: () => ['Catálogo de herramienta', `<ul class="renglones">${HERRAMIENTAS.map((h) => `<li class="renglon"><p>${h}</p></li>`).join('')}</ul>`]
  };

  function pinta(aviso, bien) {
    const [titulo, html] = PANTALLAS[pantalla]();
    main.innerHTML = `<section class="tarjeta"><h2 class="titulo-pantalla" tabindex="-1">${titulo}</h2><div data-resultado role="status">${aviso ? `<p class="aviso ${bien ? 'aviso-ok' : 'aviso-bloqueo'}">${aviso}</p>` : ''}</div>${html}</section>`;
  }

  /* La persona se mueve por su cuenta. */
  function ir(clave, aviso) {
    pantalla = clave; pinta(aviso, true); main.querySelector('h2').focus();
    if (window.MenuPruebas) MenuPruebas.estoyEn(clave);
  }

  /* Abre una pantalla con una persona. Con un caso, solo con sus solicitudes, sin tocar lo capturado. */
  function abre(persona, clave, folios) {
    quien = persona; pantalla = clave; deCaso = Boolean(folios);
    solicitudes = folios ? EJEMPLO.filter((s) => folios.includes(s.folio)).map((s) => ({ ...s })) : lee() || solicitudes;
    pinta();
  }

  const ACCIONES = {
    aprobar: (s) => { s.estado = 'Por entregar'; return `${s.folio} aprobada. Sigue la entrega.`; },
    observar: (s) => { s.estado = 'Con observaciones'; s.nota = 'Falta decir cuántos días la necesitas.'; return `${s.folio} regresó con una observación.`; },
    reenviar: (s) => { s.estado = 'En revisión'; return `${s.folio} volvió a revisión.`; },
    entregar: (s) => { s.estado = 'Prestada'; return `Entrega de ${s.folio} registrada.`; },
    recibir: (s) => { solicitudes = solicitudes.filter((x) => x !== s); return `Devolución de ${s.folio} registrada.`; }
  };
  const FALLA = 'No se pudo guardar. Lo que escribiste sigue aquí: inténtalo de nuevo.';

  main.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-hace]'); if (!b) return;
    const hace = b.dataset.hace;
    if (hace.startsWith('ir:')) { ir(hace.slice(3)); return; }
    if (hace === 'abrir') { solicitudes.sort((x) => (x.folio === b.dataset.folio ? -1 : 0)); ir('revisar'); return; }
    b.disabled = true; let dijo;
    try { await servicio(() => { dijo = ACCIONES[hace](solicitudes.find((s) => s.folio === b.dataset.folio)); }); pinta(dijo, true); } catch (e) { pinta(FALLA, false); }
    main.querySelector('h2').focus();
  });

  main.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target; const aviso = f.querySelector('[data-aviso]'); const boton = f.querySelector('button');
    const falta = [...f.querySelectorAll('[required]')].find((c) => !c.value.trim());
    aviso.innerHTML = '';
    if (falta) { aviso.innerHTML = `<p class="aviso aviso-bloqueo">${falta.id === 'huerto' ? 'Escribe el nombre del huerto.' : 'Elige una herramienta.'}</p>`; falta.focus(); return; }
    boton.disabled = true; boton.textContent = 'Enviando…';
    const nueva = { folio: `H-${String(100 + solicitudes.length)}`, quien, huerto: f.huerto.value || 'Sin nombre', herramienta: f.herramienta.value || 'Sin elegir', estado: 'En revisión' };
    try { await servicio(() => solicitudes.push(nueva)); ir('mias', `Solicitud ${nueva.folio} enviada.`); } catch (e) {
      boton.disabled = false; boton.textContent = 'Enviar solicitud'; aviso.innerHTML = `<p class="aviso aviso-bloqueo">${FALLA}</p>`;
    }
  });

  function reinicia() { deCaso = false; solicitudes = EJEMPLO.map((s) => ({ ...s })); guarda(); }

  return {
    abre, reinicia, cuantas: () => (lee() || solicitudes).length,
    arranca() { solicitudes = lee() || []; if (!lee()) reinicia(); if (!main.firstChild) pinta(); }
  };
})();
