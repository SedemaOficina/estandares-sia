/* =========================================================
   mas-usadas.js · Módulo «mas-usadas» · nivel OPCIONAL

   «Las más usadas» arriba de una lista larga: un grupo corto con las opciones
   que más elige esa persona en ese campo y, debajo, la lista completa en su
   orden de siempre. No preselecciona nada ni quita opciones de su lugar: las
   del grupo se repiten arriba.

   Contrato HTML: data-mas-usadas en el [data-campo] de una lista con búsqueda
   ([data-combo]) o de un <select> del núcleo (también los de una cascada).
   Con texto, ese es el nombre del grupo: data-mas-usadas="Los más usados".

   El uso lo da el sistema, por persona, en window.FORMKIT_MAS_USADAS:
     { area: { 'DGA': 14, 'DGB': 6 }, alcaldia: ['Coyoacán', 'Tlalpan'] }
   por el nombre del campo: cuántas veces eligió cada opción (por su clave o
   por su nombre) o las opciones ya ordenadas. El módulo no cuenta, no guarda
   nada en el dispositivo y no agrega nada al envío. Si el uso llega después
   de cargar la página, FormKit.masUsadas.recarga() lo pone al momento.

   Sale sólo si la lista tiene al menos masUsadas.minOpciones y, de las que se
   pueden elegir hoy, alguna llega a masUsadas.minUsos (con conteo).
   ========================================================= */
(function () {
  'use strict';
  /* Lo que vuelve a pintar cada <select>, para FormKit.masUsadas.recarga. */
  const repintores = new Set();
  const limpio = (v) => FormKit.utilidades.normalizaBusqueda(v);

  /* Las opciones más usadas de un campo, de la más a la menos usada. Con el mismo uso, en el orden de la lista. */
  function de(campo, opciones) {
    if (!campo || !campo.hasAttribute('data-mas-usadas')) return [];
    const { max, minUsos, minOpciones } = FormKit.config.masUsadas;
    if (opciones.length < minOpciones) return [];
    const todos = window.FORMKIT_MAS_USADAS || {};
    const n = campo.dataset.campo;
    /* En una fila agregada el campo se llama «grupo.0.area»: cuenta el uso de «area». */
    const uso = todos[n] || todos[n.split('.').pop()];
    if (!uso || typeof uso !== 'object') return [];
    const pares = Array.isArray(uso) ? uso.map((v, i) => [v, minUsos + uso.length - i]) : Object.entries(uso);
    const conteo = new Map(pares.map(([v, k]) => [limpio(v), Number(k) || 0]));
    const veces = (o) => Math.max(conteo.get(limpio(o.valor)) || 0, conteo.get(limpio(o.nombre)) || 0);
    return opciones.filter((o) => veces(o) >= minUsos).sort((a, b) => veces(b) - veces(a)).slice(0, max);
  }
  const titulo = (campo) => campo.getAttribute('data-mas-usadas').trim() || FormKit.config.mensajes.masUsadas;

  FormKit.masUsadas = { de, titulo, recarga() { for (const fn of repintores) fn(); } };

  FormKit.registra('mas-usadas', {
    selector: '[data-mas-usadas]',
    iniciar(form, ctx) {
      const { $, $$ } = ctx;
      for (const campo of $$('[data-mas-usadas]', form)) arma(campo);
      form.addEventListener('formkit:fila', (e) => { for (const campo of $$('[data-mas-usadas]', e.detail.fila)) arma(campo); });

      /* La lista con búsqueda las pide cada vez que se abre (combo.js); aquí, sólo el <select>. */
      function arma(campo) {
        const sel = $('select', campo);
        if (!sel || campo.dataset.masUsadasListo !== undefined) return;
        campo.dataset.masUsadasListo = '';
        /* Una cascada rehace sus opciones al cambiar el padre: el grupo se pone otra vez. */
        const observa = new MutationObserver(pinta);
        function pinta() {
          observa.disconnect();
          const valor = sel.value;
          const antes = $('[data-grupo-mas-usadas]', sel);
          if (antes) antes.remove();
          const opciones = [...sel.options].filter((o) => o.value && !o.disabled).map((o) => ({ valor: o.value, nombre: o.textContent.trim() }));
          const usadas = de(campo, opciones);
          if (usadas.length) {
            const grupo = document.createElement('optgroup');
            grupo.label = titulo(campo);
            grupo.setAttribute('data-grupo-mas-usadas', '');
            for (const o of usadas) grupo.appendChild(new Option(o.nombre, o.valor));
            /* Debajo de «Elige una opción», que sigue siendo la primera. */
            const primera = sel.options[0];
            sel.insertBefore(grupo, primera && !primera.value ? primera.nextSibling : sel.firstChild);
          }
          /* Mover opciones no cambia lo elegido. */
          if (sel.value !== valor) sel.value = valor;
          observa.observe(sel, { childList: true, subtree: true });
        }
        repintores.add(pinta);
        pinta();
      }
    }
  });
}());
