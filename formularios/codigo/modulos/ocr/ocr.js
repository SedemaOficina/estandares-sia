/* =========================================================
   ocr.js · Módulo «ocr» · nivel OPCIONAL · depende de «visor»

   Copiar texto de un PDF escaneado. Muchos documentos llegan escaneados: el
   PDF es una imagen y su texto no se puede seleccionar. El botón «Copiar
   texto de una zona» de la barra del visor deja dibujar un recuadro sobre
   la hoja (o elegir «Toda la hoja») y reconoce su texto en el mismo equipo,
   con Tesseract.js y el modelo de español guardados junto al sistema
   (vendor/tesseract.js, vendor/tesseract.js-core, vendor/@tesseract.js-data/spa):
   ningún dato sale del equipo y no se usa ningún servicio externo. Se carga
   la primera vez que se usa (unos 14 MB) y el texto queda en un cuadro
   editable, con la advertencia de revisarlo antes de pegarlo (P234, SIGO).

   Por qué se vuelve a pintar la zona: el visor pinta la hoja al ancho de la
   pantalla (unos 60 puntos por pulgada) y con eso el reconocimiento falla.
   Aquí la zona se pinta a FORMKIT_CONFIG.ocr.ppp (300), con el mismo giro
   que se ve en el visor (FormKit.visor.giro()).

   Contrato HTML: ninguno propio. Se carga después de visor.js y agrega su
   botón a la barra del visor, antes de «Abrir en otra pestaña». Las rutas,
   si las bibliotecas no están en vendor/ junto a la carpeta del estándar:
   FORMKIT_CONFIG.ocr.tesseract, .nucleo y .idiomas.
   CUÁNDO NO: documentos que ya traen texto (se selecciona en el visor del
   navegador) o datos que se deben capturar tal cual los dice la persona.
   ========================================================= */
(function () {
  'use strict';
  const src = document.currentScript && document.currentScript.src;
  const raiz = src && src.match(/^(.*\/)(?:modulos\/ocr\/ocr|formkit)\.js(?:\?.*)?$/);
  const VENDOR = raiz ? new URL('../vendor/', raiz[1]).href : new URL('vendor/', document.baseURI).href;
  const carpeta = (r, defecto) => { const x = r || new URL(defecto, VENDOR).href; return new URL(x.endsWith('/') ? x : `${x}/`, document.baseURI).href; };
  const SVG = 'http://www.w3.org/2000/svg';
  let listo = false;

  function prepara() {
    const d = document.querySelector('[data-visor]');
    if (listo || !d || !FormKit.visor) return;
    listo = true;
    const cfg = Object.assign({ tesseract: '', nucleo: '', idiomas: '', idioma: 'spa', ppp: 300 }, FormKit.config.ocr || {});
    const M = FormKit.config.mensajes;
    const { plantilla, idUnico } = FormKit.utilidades;
    const hojas = d.querySelector('[data-visor-hojas]');
    const controles = d.querySelector('.visor-controles');
    const abrir = d.querySelector('[data-visor-abrir]');
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
    const boton = (cls, txt) => { const b = el('button', cls, txt); b.type = 'button'; return b; };

    /* Botón en la barra del visor. */
    const activa = boton('visor-icono ocr-boton');
    activa.title = M.ocrBoton;
    activa.setAttribute('aria-label', M.ocrBotonNombre);
    activa.setAttribute('aria-pressed', 'false');
    activa.appendChild(FormKit.icono('texto'));
    controles.insertBefore(activa, abrir || null);

    /* Franja de instrucción, bajo la barra. */
    const franja = el('div', 'ocr-franja'); franja.hidden = true;
    const toda = boton('btn btn-secundario btn-compacto');
    const cancela = boton('btn btn-secundario btn-compacto', M.ocrCancelar);
    franja.append(el('p', 'ocr-franja-texto', M.ocrInstruccion), toda, cancela);

    /* Panel con el texto reconocido. */
    const panel = el('section', 'ocr-panel'); panel.hidden = true;
    const titulo = el('h4', 'ocr-titulo', M.ocrTitulo); titulo.id = idUnico('ocr-titulo');
    panel.setAttribute('aria-labelledby', titulo.id);
    const estado = el('p', 'ocr-estado'); estado.setAttribute('aria-live', 'polite');
    const texto = el('textarea', 'control ocr-texto'); texto.id = idUnico('ocr-texto'); texto.rows = 4; texto.spellcheck = false;
    const etiqueta = el('label', 'solo-lector', M.ocrEtiqueta); etiqueta.htmlFor = texto.id;
    const nota = el('p', 'ocr-nota', M.ocrRevisa);
    const acciones = el('div', 'ocr-acciones');
    const copia = boton('btn btn-primario btn-compacto', M.ocrCopiar);
    const otra = boton('btn btn-secundario btn-compacto', M.ocrOtraZona);
    const cierra = boton('btn btn-secundario btn-compacto', M.ocrCerrar);
    acciones.append(copia, otra, cierra);
    panel.append(titulo, estado, etiqueta, texto, nota, acciones);
    d.querySelector('.visor-barra').after(franja, panel);

    /* Modo «dibujar recuadro». */
    let modo = false;
    const hojaVisible = () => {
      const figs = [...hojas.querySelectorAll('.visor-hoja-pdf, .visor-imagen')];
      const caja = hojas.getBoundingClientRect();
      let mejor = figs[0], area = -1;
      for (const f of figs) { const r = f.getBoundingClientRect(); const a = Math.max(0, Math.min(r.bottom, caja.bottom) - Math.max(r.top, caja.top)); if (a > area) { area = a; mejor = f; } }
      return mejor;
    };
    const numHoja = (f) => (f && f.dataset.hoja ? Number(f.dataset.hoja) : 1);
    const rotulaToda = () => { toda.textContent = plantilla(M.ocrTodaLaHoja, { n: numHoja(hojaVisible()) }); };
    const ponModo = (si) => {
      modo = si;
      activa.setAttribute('aria-pressed', String(si));
      hojas.classList.toggle('ocr-modo', si);
      franja.hidden = !si;
      if (si) { rotulaToda(); panel.hidden = true; }
    };
    activa.addEventListener('click', () => ponModo(!modo));
    cancela.addEventListener('click', () => { ponModo(false); activa.focus(); });
    otra.addEventListener('click', () => ponModo(true));
    cierra.addEventListener('click', () => { panel.hidden = true; activa.focus(); });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modo) { e.preventDefault(); e.stopPropagation(); ponModo(false); activa.focus(); } }, true);
    hojas.addEventListener('scroll', () => { if (modo) rotulaToda(); });
    toda.addEventListener('click', () => { const f = hojaVisible(); if (f) { ponModo(false); reconoce(f, [0, 0, 1, 1]); } });

    /* El recuadro se dibuja en una capa SVG sobre la hoja: sin estilos en línea. */
    let inicio = null;
    const limita = (v, a, b) => Math.min(Math.max(v, a), b);
    hojas.addEventListener('pointerdown', (e) => {
      if (!modo || e.button !== 0) return;
      const lienzo = e.target.closest('.visor-lienzo');
      if (!lienzo) return;
      e.preventDefault();
      const fig = lienzo.closest('.visor-hoja-pdf') || lienzo.parentElement;
      const f = fig.getBoundingClientRect();
      const capa = document.createElementNS(SVG, 'svg');
      capa.setAttribute('class', 'ocr-capa'); capa.setAttribute('aria-hidden', 'true');
      capa.setAttribute('viewBox', `0 0 ${f.width} ${f.height}`);
      const rect = document.createElementNS(SVG, 'rect'); rect.setAttribute('class', 'ocr-recuadro');
      capa.appendChild(rect); fig.appendChild(capa);
      inicio = { lienzo, fig, capa, rect, r: lienzo.getBoundingClientRect(), f, x: e.clientX, y: e.clientY };
      hojas.setPointerCapture(e.pointerId);
      dibuja(e);
    });
    function dibuja(e) {
      const { r, f, rect, x, y } = inicio;
      const x0 = limita(Math.min(x, e.clientX), r.left, r.right), x1 = limita(Math.max(x, e.clientX), r.left, r.right);
      const y0 = limita(Math.min(y, e.clientY), r.top, r.bottom), y1 = limita(Math.max(y, e.clientY), r.top, r.bottom);
      rect.setAttribute('x', x0 - f.left); rect.setAttribute('y', y0 - f.top);
      rect.setAttribute('width', x1 - x0); rect.setAttribute('height', y1 - y0);
      inicio.zona = [(x0 - r.left) / r.width, (y0 - r.top) / r.height, (x1 - r.left) / r.width, (y1 - r.top) / r.height];
    }
    hojas.addEventListener('pointermove', (e) => { if (inicio) dibuja(e); });
    hojas.addEventListener('pointerup', (e) => {
      if (!inicio) return;
      dibuja(e);
      const { zona, fig, capa } = inicio;
      inicio = null;
      setTimeout(() => capa.remove(), 400);
      if (!zona || zona[2] - zona[0] < 0.02 || zona[3] - zona[1] < 0.01) return; /* un clic, no un recuadro */
      ponModo(false);
      reconoce(fig, zona);
    });

    /* La zona, pintada a la resolución del reconocimiento. */
    async function lienzoDeZona(fig, zona) {
      const img = fig.matches('.visor-imagen') ? fig : fig.querySelector('img');
      const fuente = el('canvas');
      if (img) {
        fuente.width = img.naturalWidth; fuente.height = img.naturalHeight;
        fuente.getContext('2d').drawImage(img, 0, 0);
      } else {
        const doc = FormKit.visor.documento();
        const n = numHoja(fig), pagina = await doc.getPage(n);
        const g = FormKit.visor.giro();
        const giro = (pagina.rotate + (g.todas || 0) + ((g.hojas || {})[n] || 0)) % 360;
        const vista = pagina.getViewport({ scale: cfg.ppp / 72, rotation: giro });
        fuente.width = Math.floor(vista.width); fuente.height = Math.floor(vista.height);
        await pagina.render({ canvasContext: fuente.getContext('2d'), viewport: vista }).promise;
      }
      const [a, b, c, e] = zona;
      const x = Math.floor(a * fuente.width), y = Math.floor(b * fuente.height);
      const w = Math.max(1, Math.floor((c - a) * fuente.width)), h = Math.max(1, Math.floor((e - b) * fuente.height));
      const recorte = el('canvas');
      recorte.width = w; recorte.height = h;
      const ctx = recorte.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(fuente, x, y, w, h, 0, 0, w, h);
      return recorte;
    }

    /* Tesseract.js, cargado la primera vez. */
    let trabajador = null;
    const cargaScript = (url) => new Promise((ok, mal) => { const s = el('script'); s.src = url; s.addEventListener('load', ok); s.addEventListener('error', () => mal(new Error(`No se pudo cargar ${url}`))); document.head.append(s); });
    async function dameTrabajador() {
      if (trabajador) return trabajador;
      const base = carpeta(cfg.tesseract, 'tesseract.js/');
      trabajador = (async () => {
        if (!window.Tesseract) await cargaScript(new URL('tesseract.min.js', base).href);
        return window.Tesseract.createWorker(cfg.idioma, 1, {
          workerPath: new URL('worker.min.js', base).href,
          corePath: carpeta(cfg.nucleo, 'tesseract.js-core/'),
          langPath: carpeta(cfg.idiomas, '@tesseract.js-data/spa/'),
          workerBlobURL: false,
          logger: (m) => {
            if (m.status === 'recognizing text') estado.textContent = plantilla(M.ocrLeyendoAvance, { n: Math.round(m.progress * 100) });
            else if (/load|initializ/.test(m.status)) estado.textContent = M.ocrPreparando;
          }
        });
      })();
      try { return await trabajador; } catch (e) { trabajador = null; throw e; }
    }

    /* Renglones de un mismo párrafo se unen; la palabra cortada con guion al final del renglón, también. */
    const limpia = (t) => t.replace(/\r/g, '').replace(/(\p{L})-\n(\p{L})/gu, '$1$2').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n\n');

    async function reconoce(fig, zona) {
      panel.hidden = false;
      texto.value = '';
      texto.hidden = true; nota.hidden = true; copia.hidden = true;
      estado.textContent = M.ocrPreparandoZona;
      panel.scrollIntoView({ block: 'nearest' });
      try {
        const [lienzo, t] = await Promise.all([lienzoDeZona(fig, zona), dameTrabajador()]);
        estado.textContent = M.ocrLeyendo;
        const r = await t.recognize(lienzo);
        const limpio = limpia(r.data.text || '');
        texto.value = limpio;
        texto.hidden = false; nota.hidden = !limpio; copia.hidden = !limpio;
        texto.rows = Math.min(10, Math.max(3, Math.ceil(limpio.length / 70)));
        estado.textContent = limpio ? M.ocrListo : M.ocrSinTexto;
        if (limpio) copia.focus();
        d.dispatchEvent(new CustomEvent('formkit:ocr-texto', { bubbles: true, detail: { hoja: numHoja(fig), texto: limpio } }));
      } catch (e) {
        console.warn('FormKit, copiar texto:', e);
        estado.textContent = M.ocrError;
      }
    }

    copia.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(texto.value); estado.textContent = M.ocrCopiado; }
      catch (e) { texto.select(); estado.textContent = M.ocrCopiaManual; }
    });

    /* Al cerrar el visor u abrir otro documento, lo anterior no se mezcla. */
    d.addEventListener('close', () => { ponModo(false); panel.hidden = true; });
  }

  FormKit.registra('ocr', { selector: '[data-visor]', fueraDelFormulario: true, iniciar() { prepara(); } });
}());
