/* =========================================================
   sugerencia.js · Módulo «sugerencia» · nivel OPCIONAL

   Lo que el sistema llena por su cuenta (el área según el tema, el cargo de
   quien ya escribió antes, un plazo) se distingue de lo que escribió la
   persona: el control se ve en azul con contorno punteado y debajo dice
   «Sugerencia: revísala.» con el motivo, también para el lector de pantalla.
   En cuanto la persona cambia el dato, la marca se quita: ya es suyo.
   Acomodar espacios y mayúsculas al salir del campo no cuenta como cambio.

   Contrato HTML (dato que llega sugerido desde el servidor):
     <div class="campo" data-campo="area" data-sugerencia="El asunto menciona «tala».">
       … <select class="control select" id="area" name="area">…</select> …
     </div>
   Desde el código de la página, cuando el sistema propone un dato:
     FormKit.sugiere('area', 'El asunto menciona «tala».', 'DGIVA');  // el valor es opcional
     FormKit.sugerido('area');        // true mientras siga la sugerencia sin cambio
     FormKit.quitaSugerencia('area');
   Al quitarse se dispara «formkit:sugerencia-quitada» en el campo.
   ========================================================= */
(function () {
  'use strict';
  const porForm = new Map();
  const formDe = (nombre) => { const c = document.querySelector(`[data-campo="${nombre}"]`); return c && c.closest('form'); };
  const llama = (nombre, fn, ...args) => { const f = formDe(nombre); const api = f && porForm.get(f); return api ? api[fn](nombre, ...args) : false; };
  FormKit.sugiere = (nombre, motivo, valor) => llama(nombre, 'sugiere', motivo, valor);
  FormKit.sugerido = (nombre) => llama(nombre, 'sugerido');
  FormKit.quitaSugerencia = (nombre) => llama(nombre, 'quita');

  FormKit.registra('sugerencia', {
    iniciar(form, ctx) {
      const { $$, M, envoltura, controlesDe, valorDe, idUnico } = ctx;
      const marcados = new Map();
      const comparable = (v) => (Array.isArray(v) ? v.join('\u0001') : String(v == null ? '' : v)).trim().replace(/\s+/g, ' ').toLocaleLowerCase('es-MX');

      function quita(nombre) {
        const m = marcados.get(nombre); if (!m) return false;
        marcados.delete(nombre);
        m.campo.removeAttribute('data-sugerido');
        m.nota.remove();
        for (const c of controlesDe(nombre)) {
          const d = (c.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== m.nota.id);
          if (d.length) c.setAttribute('aria-describedby', d.join(' ')); else c.removeAttribute('aria-describedby');
        }
        m.campo.dispatchEvent(new CustomEvent('formkit:sugerencia-quitada', { bubbles: true, detail: { campo: nombre } }));
        return true;
      }

      function sugiere(nombre, motivo, valor) {
        const campo = envoltura(nombre); if (!campo) return false;
        quita(nombre);
        const ctls = controlesDe(nombre);
        if (valor !== undefined && ctls.length) {
          const radio = ctls.find((c) => c.type === 'radio' && c.value === String(valor));
          if (radio) radio.checked = true; else ctls[0].value = valor;
          const ctl = radio || ctls[0];
          ctl.dispatchEvent(new Event('input', { bubbles: true }));
          ctl.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const v = valorDe(nombre);
        if (!comparable(v)) return false;
        const nota = document.createElement('p');
        nota.className = 'sugerencia-nota';
        nota.id = idUnico(`sugerencia-${nombre}`);
        const b = document.createElement('strong'); b.textContent = M.sugerencia;
        nota.append(b);
        if (motivo) nota.append(` ${motivo}`);
        /* Debajo del control y antes del error: en un renglón ocupa la cuarta fila de la subrejilla del núcleo. */
        const err = campo.querySelector(':scope > .err');
        if (err) campo.insertBefore(nota, err); else campo.append(nota);
        for (const c of ctls) c.setAttribute('aria-describedby', `${c.getAttribute('aria-describedby') || ''} ${nota.id}`.trim());
        campo.setAttribute('data-sugerido', '');
        marcados.set(nombre, { campo, nota, valor: comparable(v) });
        return true;
      }

      const revisa = () => { for (const [n, m] of marcados) if (comparable(valorDe(n)) !== m.valor) quita(n); };
      /* Después de que el núcleo acomoda el valor (espacios, mayúsculas) y de que otros módulos lo cambian. */
      for (const t of ['input', 'change', 'focusout']) form.addEventListener(t, () => setTimeout(revisa, 0));
      form.addEventListener('reset', () => setTimeout(() => { for (const n of [...marcados.keys()]) quita(n); }, 0));

      porForm.set(form, { sugiere, quita, sugerido: (n) => marcados.has(n) });
      for (const campo of $$('[data-campo][data-sugerencia]', form)) sugiere(campo.dataset.campo, campo.dataset.sugerencia);
    }
  });
}());
