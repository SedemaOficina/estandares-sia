/* =========================================================
   trabajando.js · Módulo «trabajando» · nivel RECOMENDADO

   Aviso grande al centro, encima de todo, mientras dura una operación que
   tarda: subir archivos, crear un documento desde una plantilla, asignar un
   número, generar un informe (FRM-90). Deshabilitar el botón no basta: la
   persona no sabe si el sistema sigue trabajando y vuelve a pulsar o cierra
   la ventana. Mientras trabaja no se cierra con Escape ni con un clic.
   Al terminar puede mostrar el éxito en el mismo lugar, con palomita: se
   quita solo (trabajando.exitoMs) o con un clic o una tecla.

   Dos animaciones: hoja con flecha que sube (tipo «archivos») y círculo que
   gira (lo demás). Con movimiento reducido no hay animación: el icono queda
   fijo y el texto dice que el sistema sigue trabajando.

   Desde código:
     const t = FormKit.trabajando({ texto: 'Subiendo 2 archivos…', tipo: 'archivos' });
     t.texto('Subiendo 1 de 2…');           // cambia el texto y lo anuncia
     await t.listo('Se guardaron 2 archivos.'); // éxito al centro; resuelve al quitarse
     t.cierra();                             // sin éxito (por ejemplo, ante un error)
   O, con una promesa:
     await FormKit.trabajando.durante(guardar(), { texto: 'Guardando…', exito: 'Registro guardado.' });
   Si la promesa falla, el aviso se quita y el error sigue su camino: el
   mensaje va junto al campo o en el aviso del formulario o del diálogo
   abierto, nunca dentro de este aviso.
   CUÁNDO NO: para lo que tarda menos de un segundo (basta el botón con
   aria-busy, FRM-37) ni para errores.
   ========================================================= */
(function () {
  'use strict';
  const { idUnico } = FormKit.utilidades;

  function abre(cfg = {}) {
    const M = FormKit.config.mensajes;
    const conf = FormKit.config.trabajando || {};
    const d = document.createElement('dialog');
    d.className = 'trabajando';
    d.dataset.tipo = cfg.tipo === 'archivos' ? 'archivos' : 'general';
    d.setAttribute('aria-busy', 'true');
    const idT = idUnico('trab-t');
    d.setAttribute('aria-labelledby', idT);

    const figura = document.createElement('div');
    figura.className = 'trabajando-figura';
    if (d.dataset.tipo === 'archivos') {
      /* La hoja se dibuja con CSS; la flecha es «abajo» del sprite, girada hacia arriba. */
      const hoja = document.createElement('span'); hoja.className = 'trabajando-hoja';
      hoja.appendChild(FormKit.icono('abajo', 'icono trabajando-flecha'));
      figura.appendChild(hoja);
    }
    else { const g = document.createElement('span'); g.className = 'trabajando-giro'; figura.appendChild(g); }
    const ok = FormKit.icono('ok', 'icono trabajando-ok');
    figura.appendChild(ok);

    const titulo = document.createElement('p'); titulo.className = 'trabajando-texto'; titulo.id = idT; titulo.textContent = cfg.texto || M.trabajandoTexto;
    const detalle = document.createElement('p'); detalle.className = 'trabajando-detalle'; detalle.textContent = cfg.detalle === undefined ? M.trabajandoDetalle : cfg.detalle;
    detalle.hidden = !detalle.textContent;
    d.append(figura, titulo, detalle);

    let estado = 'trabajando';
    let alCerrar = null;
    const cerrado = new Promise((r) => { alCerrar = r; });
    /* Mientras trabaja, Escape no lo quita: el navegador lanza «cancel» y se ignora. */
    d.addEventListener('cancel', (e) => { if (estado === 'trabajando') e.preventDefault(); });
    /* El clic no sigue al documento: el módulo «modal» cierra los diálogos al tocar el velo. */
    const quitaAlTocar = (e) => { e.stopPropagation(); if (estado === 'listo') cierra(); };
    d.addEventListener('click', quitaAlTocar);
    d.addEventListener('keydown', (e) => { if (estado === 'listo') { e.preventDefault(); cierra(); } });
    d.addEventListener('close', () => cierra());

    const anterior = document.activeElement;
    document.body.appendChild(d);
    /* showModal deja inerte lo de atrás; sin controles dentro, el foco queda en el diálogo. */
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    FormKit.anuncia(`${titulo.textContent} ${detalle.hidden ? '' : detalle.textContent}`.trim());

    let temporizador = 0;
    function cierra() {
      if (estado === 'cerrado') return;
      estado = 'cerrado';
      clearTimeout(temporizador);
      if (d.open && d.close) d.close(); else d.removeAttribute('open');
      d.remove();
      /* El foco vuelve a donde estaba, si sigue en la página. */
      if (anterior && anterior.isConnected && anterior.focus) anterior.focus();
      alCerrar();
    }
    return {
      elemento: d,
      texto(t) { if (estado !== 'trabajando') return; titulo.textContent = t; FormKit.anuncia(t); },
      listo(t, { ms } = {}) {
        if (estado !== 'trabajando') return cerrado;
        estado = 'listo';
        d.removeAttribute('aria-busy');
        d.dataset.estado = 'listo';
        titulo.textContent = t || M.trabajandoListo;
        detalle.textContent = M.trabajandoQuitar;
        detalle.hidden = false;
        FormKit.anuncia(titulo.textContent);
        temporizador = setTimeout(cierra, ms || conf.exitoMs || 2500);
        return cerrado;
      },
      cierra() { cierra(); return cerrado; },
      cerrado
    };
  }

  /* Con una promesa: aviso mientras corre, éxito si se pide, y el error sigue su camino. */
  async function durante(promesa, cfg = {}) {
    const t = abre(cfg);
    try {
      const r = await promesa;
      if (cfg.exito) await t.listo(cfg.exito); else t.cierra();
      return r;
    } catch (e) {
      t.cierra();
      throw e;
    }
  }

  FormKit.trabajando = Object.assign(abre, { durante });
  FormKit.registra('trabajando', { selector: '[data-trabajando]', fueraDelFormulario: true, iniciar() {} });
}());
