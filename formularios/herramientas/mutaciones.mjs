#!/usr/bin/env node
/* =========================================================
   mutaciones.mjs · ¿Las pruebas protegen lo que dicen?

   Una prueba que pasa con el código bueno no basta: también debe fallar si
   alguien rompe lo que protege. Esta orden rompe a propósito, una por una,
   correcciones conocidas (cada «mutación» deshace una corrección o una regla)
   en una COPIA del paquete, corre la prueba que la protege y exige que falle.
   Las seis primeras son las que la auditoría del 19 oct 2026 encontró en verde
   (A1-12); las demás, las del bloque 6 y las de versiones posteriores.

   Antes corre las mismas pruebas sin mutar: deben pasar (si no, el resultado
   no diría nada). No toca el paquete: la copia vive en la carpeta temporal y
   se reutiliza en cada corrida.

   Uso: node herramientas/mutaciones.mjs        (npm run mutaciones; en cada versión)
   Sale con 1 si una mutación sigue en verde.
   ========================================================= */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const P06 = 'pruebas/06-servidor-y-herramientas.prueba.mjs', P07 = 'pruebas/07-correcciones.prueba.mjs', P08 = 'pruebas/08-auditoria.prueba.mjs', P04 = 'pruebas/04-modulos.prueba.mjs';

/* Cada mutación: qué rompe, en qué archivo, el texto exacto que cambia y la prueba (archivo y nombre) que debe fallar. */
export const MUTACIONES = [
  { id: 'P38', que: 'El servidor exige sólo la condición más cercana de un campo, no las de sus ancestros', archivo: 'codigo/servidor/validar.mjs', de: 'const activoDef = (c, fila = null) => (c.condiciones || [c.si, c.siPadre].filter(Boolean)).every((si) => cumple(si, fila)) && modoCascada(c);', a: 'const activoDef = (c, fila = null) => [c.si].filter(Boolean).every((si) => cumple(si, fila)) && modoCascada(c);', prueba: [P06, '\\(P38\\)'] },
  { id: 'P37', que: 'La lista con búsqueda ofrece dos veces un nombre repetido del catálogo', archivo: 'codigo/modulos/combo/combo.js', de: '.filter((o) => o && o.nombre && !vistos.has(o.nombre) && vistos.add(o.nombre));', a: '.filter((o) => o && o.nombre);', prueba: [P08, 'A1-12, P37'] },
  { id: 'P41', que: 'Por pasos, el rechazo del servidor ya no abre el paso con el error', archivo: 'codigo/modulos/pasos/pasos.js', de: 'FormKit.ganchos.erroresServidor = (f, fallos) => {', a: 'FormKit.ganchos.erroresServidor = (f, fallos) => { return false;', prueba: [P08, 'A1-12, P41'] },
  { id: 'P96', que: 'El visor sólo encuentra pdf.js si el estándar está en codigo/ o dist/', archivo: 'codigo/modulos/visor/visor.js', de: "const PDFJS_JUNTO = raiz ? new URL('../vendor/pdfjs-dist/', raiz[1]).href : '';", a: "const PDFJS_JUNTO = raiz && /\\/(codigo|dist)\\/$/.test(raiz[1]) ? new URL('../vendor/pdfjs-dist/', raiz[1]).href : '';", prueba: [P08, 'A1-12, P96'] },
  { id: 'P127', que: 'La foto recodificada sólo se usa si pesa menos (la que pesa más viaja sin recodificar)', archivo: 'codigo/modulos/archivos/archivos.js', de: 'if (opt && (opt.blob.size < f.size || !c.conservarExif)) {', a: 'if (opt && opt.blob.size < f.size) {', prueba: [P07, '\\(P127\\)'] },
  { id: 'P134', que: 'Un dato de la línea de datos se puede partir en dos renglones', archivo: 'codigo/css/base.css', de: '.linea-datos-item{display:inline-block;max-width:100%;overflow-wrap:anywhere}', a: '', prueba: [P07, '\\(P134\\)'] },
  { id: 'D1-05', que: 'El catálogo trae una fila sin colonia y un código postal de 4 dígitos', archivo: 'codigo/catalogos/cdmx-ejemplo.js', de: "{ alcaldia: 'Álvaro Obregón', colonia: 'Colonia de Prueba Uno', cp: '01000' }", a: "{ alcaldia: 'Álvaro Obregón', colonia: '', cp: '1400' }", prueba: [P06, 'D1-05'] },
  { id: 'G2-01', que: 'Un rodeo de Leaflet pierde su clave en el código', archivo: 'codigo/modulos/mapa/mapa.js', de: 'iniciado oculto calcula mal el encuadre (RODEO-01). */', a: 'iniciado oculto calcula mal el encuadre. */', prueba: [P06, 'G2-01'] },
  { id: 'A5-01', que: 'Dos muestras de la guía repiten un id', archivo: 'guia-visual/index.html', de: 'id="n_correo_contacto"', a: 'id="n_correo2"', prueba: [P06, 'A5-01'] },
  { id: 'A1-14 servidor', que: 'El servidor deja de revisar como texto legible un <input data-legible>', archivo: 'codigo/servidor/validar.mjs', de: "c.tipo === 'textarea' || c.atributos?.legible ? 'texto' :", a: "c.tipo === 'textarea' ? 'texto' :", prueba: [P06, 'A1-14'] },
  { id: 'A1-14 navegador', que: 'El navegador deja de revisar el largo máximo de un texto sin formato', archivo: 'codigo/js/formkit.core.js', de: 'if (a.maxlength && largo > Number(a.maxlength)) return', a: 'if (false) return', prueba: [P08, 'A1-14'] },
  { id: 'F2-13', que: 'La confirmación deja de avisar cuando el botón dice «Aceptar»', archivo: 'codigo/modulos/modal/modal.js', de: 'if (!cfg.si || /^(aceptar|confirmar|s[ií]|ok|de acuerdo|continuar|listo)$/i.test(String(cfg.si).trim()))', a: 'if (!cfg.si)', prueba: [P08, 'F2-13'] },
  { id: 'F5-01', que: 'El árbol de la guía deja de agregar el acuse', archivo: 'guia-visual/guia.js', de: 'const conAcuse = !form.elements.interna.checked || form.elements.pasos.checked;', a: 'const conAcuse = form.elements.pasos.checked;', prueba: [P08, 'F5-01'] },
  { id: 'D3-01', que: 'El catálogo de ejemplo deja de avisar en una página publicada', archivo: 'codigo/js/formkit.core.js', de: 'ficticiosAvisados.add(nombre);', a: 'ficticiosAvisados.add(nombre); return;', prueba: [P08, 'D3-01'] },
  { id: 'B9-01', que: 'Un ejemplo vuelve a llevar un guion escrito en la página', archivo: 'guia-visual/ejemplos/encuesta.html', de: '<script src="encuesta-config.js"></script>', a: '<script>window.FORMKIT_CONFIG = {};</script>\n<script src="encuesta-config.js"></script>', prueba: [P08, 'B9-01'] },
  { id: 'paginación', que: 'La captura interna repite la primera página en la segunda', archivo: 'guia-visual/ejemplos/captura-interna.js', de: 'const pag = lista.slice((pagina - 1) * tam, pagina * tam);', a: 'const pag = lista.slice(0, tam);', prueba: [P04, 'paginación: cambia de página'] },
  { id: 'FRM-13', que: 'comprobar-formulario deja de señalar un campo que el CSS movió de su orden', archivo: 'herramientas/comprobar-formulario.mjs', de: 'if (arriba || izquierda) fuera.push(', a: 'if (false) fuera.push(', prueba: [P07, 'acomodación propia'] },
  { id: '1.8 ancho', que: 'El campo que no cabe ya no se ensancha al cambiar (FRM-88)', archivo: 'codigo/js/formkit.core.js', de: 'cambio pudo mostrar campos que estaban ocultos (P222). */\n        ajustaAnchos();', a: 'cambio pudo mostrar campos que estaban ocultos (P222). */', prueba: [P07, 'FRM-88'] },
  { id: '1.8 botón', que: '«Enviando…» vuelve a borrar el icono del botón (FRM-37)', archivo: 'codigo/js/formkit.core.js', de: 'textoOriginal = textoBoton(boton, M.enviando);', a: 'textoOriginal = boton.textContent; boton.textContent = M.enviando;', prueba: [P07, 'FRM-52, FRM-37'] },
  { id: '1.8 cambios', que: 'Escape cierra el diálogo aunque haya cambios sin guardar (FRM-89)', archivo: 'codigo/modulos/cambios/cambios.js', de: "if (hay(d)) { e.preventDefault(); muestraBarra(d); }", a: 'void 0;', prueba: [P07, 'FRM-89'] },
  { id: '1.8 trabajando', que: 'Escape quita el aviso «trabajando» mientras la operación sigue (FRM-90)', archivo: 'codigo/modulos/trabajando/trabajando.js', de: "if (estado === 'trabajando') e.preventDefault();", a: 'void 0;', prueba: [P07, 'FRM-90\\)'] },
  { id: '1.8 orden', que: 'La vista de «Ordenar por» se pierde al repintar (FRM-91)', archivo: 'codigo/modulos/tabla/tabla.js', de: '      else if (op) ordenaPorVista(op);', a: '', prueba: [P07, 'FRM-91'] },
  { id: '1.9 pegado', que: 'Lo pegado vuelve a cortarse por el largo máximo antes de limpiarse (P152, P155)', archivo: 'codigo/js/formkit.core.js', de: '      if (!f || !f.limpiaPegado || !texto) return;', a: '      return;', prueba: [P07, 'P152, P155'] },
  { id: '1.9 contraseña', que: 'Un PDF con contraseña vuelve a aceptarse (P153)', archivo: 'codigo/modulos/archivos/archivos.js', de: "if (e === 'pdf' && cfg.pdfCifrado(buf))", a: 'if (false)', prueba: [P07, 'P153'] },
  { id: '1.9 combo', que: 'La lista con opción de escribir vuelve a ignorar data-formato (P156)', archivo: 'codigo/modulos/combo/combo.js', de: "return f ? f.valida(f.normaliza(v), atributos, FormKit.config) || '' : '';", a: "return '';", prueba: [P07, 'P156'] },
  { id: '1.9 botones', que: 'El segundo botón de envío vuelve a quedar activo mientras se envía (P157)', archivo: 'codigo/js/formkit.core.js', de: "      for (const b of otros) b.setAttribute('aria-disabled', 'true');", a: '', prueba: [P07, 'P157'] },
  { id: '1.9 rechazo', que: 'Un rechazo {mensaje} vuelve a mostrarse como «No se pudo enviar» (P158)', archivo: 'codigo/js/formkit.core.js', de: "else if (cuerpo && typeof cuerpo.mensaje === 'string' && cuerpo.mensaje) e.errores = [{ mensaje: cuerpo.mensaje }];", a: 'void 0;', prueba: [P07, 'P158'] },
  { id: '1.9 marcador', que: 'El texto de ejemplo vuelve al color del navegador (P173)', archivo: 'codigo/css/nucleo.css', de: '.control::placeholder{color:var(--gris-cl);opacity:1}', a: '', prueba: [P07, 'P173'] },
  { id: '1.9 línea de datos', que: 'El dato largo de una línea de datos vuelve a desbordarse (P187)', archivo: 'codigo/css/base.css', de: '.linea-datos-item{display:inline-block;max-width:100%;overflow-wrap:anywhere}', a: '.linea-datos-item{white-space:nowrap}', prueba: [P07, 'P187'] },
  { id: '1.9 visor', que: 'El visor vuelve a anunciar el acercamiento y la hoja al cargar (P181)', archivo: 'codigo/modulos/visor/visor.js', de: "if (el) el.setAttribute('aria-live', 'off');", a: "if (el) el.setAttribute('aria-live', 'polite');", prueba: [P07, 'P181'] },
  { id: '1.9 usar', que: 'La lista libre vuelve a no ofrecer «Usar «…»» (P225)', archivo: 'codigo/modulos/combo/combo.js', de: 'visibles.push({ nombre: escrito, usar: true });', a: 'void 0;', prueba: [P07, 'P225'] },
  { id: '1.9 foto enorme', que: 'Una foto enorme vuelve a leerse completa antes de revisar su peso (P166)', archivo: 'codigo/modulos/archivos/archivos.js', de: 'if (esFoto && A.optimiza.topePrevio && ', a: 'if (false && ', prueba: [P07, 'P166'] },
  { id: '1.9 guardado', que: '«Borrador guardado» vuelve a anunciarse en cada cambio (P186)', archivo: 'codigo/js/formkit.core.js', de: "if (indicador) indicador.setAttribute('aria-live', 'off');", a: "if (indicador) indicador.setAttribute('aria-live', 'polite');", prueba: [P08, 'P186'] },
  { id: '1.9 resumen', que: 'El resumen de errores vuelve a llevar role=alert además del foco (P188)', archivo: 'codigo/js/formkit.core.js', de: "r.setAttribute('role', 'group');", a: "r.setAttribute('role', 'alert');", prueba: [P08, 'P188'] },
  { id: '1.9 historial', que: 'Recuperar el borrador vuelve a agregar una entrada al historial (P221)', archivo: 'codigo/modulos/pasos/pasos.js', de: 'ir(pasoValido(b.paso), { foco: false, historial: false }); fijaEntrada(); },', a: 'ir(pasoValido(b.paso), { foco: false }); },', prueba: [P08, 'P221'] },
  { id: '1.9 total', que: 'Con un solo archivo vuelve a aplicarse el total de 25 MB (P154)', archivo: 'codigo/modulos/archivos/archivos.js', de: "mbTotal: d.totalMb ? Number(d.totalMb) : (max === 1 ? mb : A.mbTotal),", a: "mbTotal: Number(d.totalMb || A.mbTotal),", prueba: [P07, 'P154'] },
  { id: '1.9 Roboto 600', que: 'Roboto semi negrita vuelve a pintarse con otra fuente (P174)', archivo: 'codigo/css/tokens.css', de: "font-weight:600;font-display:swap;src:url('../fuentes/roboto-latin-600-normal.woff2')", a: "font-weight:650;font-display:swap;src:url('../fuentes/roboto-latin-600-normal.woff2')", prueba: [P07, 'P174'] },
  { id: '1.9 movimiento', que: 'Con movimiento reducido vuelve a haber transiciones de duración casi nula (P176)', archivo: 'codigo/css/nucleo.css', de: 'transition:none !important;', a: 'transition-duration:var(--dur-nula) !important;', prueba: [P07, 'P176'] },
  { id: '1.9 marco', que: 'Lo que sólo oye el lector vuelve a salirse del marco de la tabla (P178)', archivo: 'codigo/modulos/tabla/tabla.css', de: '.tabla-marco{position:relative;', a: '.tabla-marco{', prueba: [P07, 'P178'] },
  { id: '1.9 atrasada', que: 'La etiqueta atrasada vuelve al ámbar (P191)', archivo: 'codigo/modulos/estado/estado.css', de: '.estado-atencion[data-plazo="atrasada"]{background:var(--error-bg);', a: '.estado-atencion[data-plazo="atrasada"]{', prueba: [P07, 'P191'] },
  { id: '1.9 compacto', que: 'El botón compacto vuelve a 44 px en computadora (P192)', archivo: 'codigo/css/nucleo.css', de: '  .btn-compacto{min-height:var(--objetivo-compacto)}\n', a: '', prueba: [P07, 'P192'] },
  { id: '1.9 auditor', que: 'El auditor de CSS vuelve a saltarse reglas en silencio con rutas (P175)', archivo: 'herramientas/auditor-css.mjs', de: "const omitidas = modoPaquete ? [] : ['A09', 'A13', 'A14', 'A15', 'A16'];", a: 'const omitidas = [];', prueba: [P06, 'P175'] },
  { id: '1.9.1 total servidor', que: 'El servidor vuelve a aplicar el total de 25 MB a un campo de un archivo (P154)', archivo: 'codigo/servidor/validar.mjs', de: "const mbTotal = atr.totalMb ? Number(atr.totalMb) : (max === 1 ? Number(atr.mb || A.mb) : A.mbTotal);", a: "const mbTotal = Number(atr.totalMb || A.mbTotal);", prueba: [P06, 'P154'] },
  { id: '1.9.1 descartar', que: 'Descartar el borrador tras recargar vuelve a quedarse en la entrada recargada (P221)', archivo: 'codigo/modulos/pasos/pasos.js', de: 'if (entrada > 0) history.go(-entrada); else fijaEntrada(); }', a: 'fijaEntrada(); }', prueba: [P08, 'descartarlo'] },
  { id: '1.9.2 oculto', que: 'Un campo oculto vuelve a medirse con 0 de ancho y se ensancha al renglón completo (P222)', archivo: 'codigo/js/formkit.core.js', de: 'if (!c.clientWidth) return;', a: '', prueba: [P07, 'P222'] },
  { id: '1.9.2 clases', que: 'auditar-campos deja de avisar de una clase de módulo mal escrita (P223)', archivo: 'herramientas/auditar-campos.mjs', de: 'if (!c || vistas.has(c) || !esDeModulo(c)', a: 'if (true || !c || vistas.has(c) || !esDeModulo(c)', prueba: [P08, 'P223'] },
  { id: '1.9.2 fila', que: 'La lista con búsqueda vuelve a caer fuera de la fila del control en un renglón (P224)', archivo: 'codigo/modulos/combo/combo.css', de: '.combo{grid-row:3}', a: '.combo{}', prueba: [P07, 'P224'] },
  { id: '1.9.2 hoja', que: 'El visor vuelve a girar todas las hojas e ignora el giro de una sola (P226)', archivo: 'codigo/modulos/visor/visor.js', de: ' + (estado.giros[n] || 0)) % 360;', a: ') % 360;', prueba: [P07, 'P226'] },
  { id: '1.9.2 barra', que: 'El giro de cada hoja vuelve a quedar debajo de la hoja (P227)', archivo: 'codigo/modulos/visor/visor.css', de: '.visor-girar-hoja{position:absolute;', a: '.visor-girar-hoja{', prueba: [P07, 'P227'] },
  { id: '1.9.2 franja', que: 'La confirmación de descartar el borrador vuelve a encogerse en una columna (P228)', archivo: 'codigo/css/nucleo.css', de: '.franja [data-borrador-confirma]{flex:1 1 100%;margin:0}', a: '', prueba: [P07, 'P228'] },
  { id: '1.9.2 clic', que: 'El resumen de errores vuelve a quitarse mientras se pulsa el botón y el primer clic se pierde (P230)', archivo: 'codigo/js/formkit.core.js', de: '      if (pulsando) { resumenPendiente = true; return; }', a: '', prueba: [P07, 'P230'] },
  { id: '1.9.2 equis', que: 'Los diálogos vuelven a no traer la ✕ de arriba (P231)', archivo: 'codigo/modulos/modal/modal.js', de: "for (const d of document.querySelectorAll('dialog.dialogo')) equis(d, { cierraDialogo: '' });", a: '', prueba: [P07, 'P231'] },
  { id: '1.9.2 pie', que: 'El pie del diálogo vuelve a quedar abajo, fuera de la vista, en un diálogo largo (P231)', archivo: 'codigo/modulos/modal/modal.css', de: '.dialogo-cierre{display:flex;justify-content:flex-end;margin-top:var(--e-5);position:sticky;', a: '.dialogo-cierre{display:flex;justify-content:flex-end;margin-top:var(--e-5);', prueba: [P07, 'P231'] },
  { id: '1.9.2 suaves', que: 'El botón de anular suave vuelve a verse como uno secundario (P232)', archivo: 'codigo/css/nucleo.css', de: '.btn-peligro-suave{background:var(--error-bg);border-color:var(--error-bg);color:var(--error-txt)}', a: '', prueba: [P07, 'P232'] },
  { id: '1.9.2 nombre', que: 'El límite del botón de archivos vuelve a quedar fuera de su nombre (P233)', archivo: 'codigo/modulos/archivos/archivos.js', de: "['.zona-carga-limite', 'zl']", a: "['.no-existe', 'zl']", prueba: [P07, 'P233'] },
  { id: '1.9.2 ocr', que: 'El visor vuelve a no ofrecer «Copiar texto de una zona» (P234)', archivo: 'codigo/modulos/ocr/ocr.js', de: 'controles.insertBefore(activa, abrir || null);', a: '', prueba: [P07, 'P234'] },
  { id: '1.9.3 renglon', que: 'Un renglón con fecha y hora vuelve a ponerse lado a lado por el ancho de la ventana y «Ahora» se sale del formulario (P235)', archivo: 'codigo/modulos/fecha/fecha.css', de: '.fila:has(.fecha-grupo),.fila-3:has(.fecha-grupo){grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--ancho-fila-fecha-min)),1fr))}', a: '', prueba: [P07, 'P235'] },
  { id: '1.9.3 sugerencia', que: 'Lo sugerido vuelve a verse igual que lo escrito, sin palabra ni motivo (P236)', archivo: 'codigo/modulos/sugerencia/sugerencia.js', de: "campo.setAttribute('data-sugerido', '');", a: '', prueba: [P07, 'P236'] },
  { id: '1.9.3 horas', que: 'La hora de una lista vuelve a quedar vacía, sin horas para elegir (P237)', archivo: 'codigo/modulos/fecha/fecha.js', de: "sel.replaceChildren(new Option(M.horaElige, ''), ...horas.map((h) => new Option(h, h)));", a: '', prueba: [P07, 'P237'] },
  { id: '1.9.4 tapado', que: 'Los botones fijos de un diálogo largo vuelven a tapar el campo enfocado (P248)', archivo: 'codigo/modulos/modal/modal.js', de: "    document.addEventListener('focusin', libraPie);\n", a: '', prueba: [P07, 'P248'] },
  { id: '1.9.4 abre', que: 'Un diálogo que abre la página vuelve a dar el foco a la ✕ (P249)', archivo: 'codigo/modulos/modal/modal.js', de: '    abre(d, foco);\n    return d;', a: '    d.showModal();\n    return d;', prueba: [P07, 'P249'] },
  { id: '1.9.4 sin título', que: 'Un diálogo sin título vuelve a dejar el foco en la ✕ (P249)', archivo: 'codigo/modulos/modal/modal.js', de: '.find(seVe) || d;', a: '.find(seVe);\n    if (!t) return;', prueba: [P07, 'P249'] },
  { id: '1.9.4 toque', que: 'El diálogo vuelve a moverse antes del clic y el toque se pierde (P248)', archivo: 'codigo/modulos/modal/modal.js', de: '    if (conPuntero) return;\n', a: '', prueba: [P07, 'P248'] },
  { id: '1.9.4 renglón', que: 'El renglón que se escribe vuelve a quedar bajo tres botones (P248)', archivo: 'codigo/modulos/modal/modal.js', de: '    d.style.scrollPaddingBottom = `${pie.offsetHeight + SEPARA_PIE}px`;\n', a: '', prueba: [P07, 'P248'] },
  { id: '1.9.4 girar', que: '«Girar esta hoja» vuelve a tapar la esquina del documento (P246)', archivo: 'codigo/modulos/visor/visor.css', de: ';padding-top:calc(var(--objetivo-min) + var(--e-1))}', a: '}', prueba: [P07, 'P246'] },
  { id: '1.9.4 nombre', que: 'El visor angosto vuelve a cortar el nombre del documento (P247)', archivo: 'codigo/modulos/visor/visor.css', de: '.visor-nombre{flex-basis:auto}', a: '.visor-nombre{flex-basis:0}', prueba: [P07, 'P247'] },
  { id: '1.9.4 filas', que: 'La ayuda vuelve a moverse de fila en la rejilla de un sistema (P250)', archivo: 'codigo/css/nucleo.css', de: ':where(.fila,.fila-3,.fila-2-1) .ayuda{grid-row:2}', a: '.ayuda{grid-row:2}', prueba: [P07, 'P250'] },
  { id: '1.9.4 versión', que: 'La configuración vuelve a decir otra versión y nadie avisa (P250)', archivo: 'herramientas/version.mjs', de: 'DICEN.filter(([, v]) => v !== version)', a: 'DICEN.filter(() => false)', prueba: [P06, 'P250'] },
  { id: '1.9.4 franja', que: 'El título de cada sección de la revisión vuelve a perderse entre los datos (P238)', archivo: 'codigo/modulos/revision/revision.css', de: '  background:var(--guinda-cl);\n', a: '', prueba: [P07, 'P238'] },
  { id: '1.9.4 título', que: 'El título del acuse vuelve a verse con recuadro azul (P239)', archivo: 'codigo/css/nucleo.css', de: ':is(h1,h2,h3,h4,h5,h6)[tabindex="-1"]:focus-visible{outline:none}', a: '', prueba: [P07, 'P239'] },
  { id: '1.9.4 palabra', que: 'La confirmación escrita acepta cualquier palabra (P240)', archivo: 'codigo/js/validaciones.config.js', de: "return palabra && v === palabra ? ''", a: "return palabra && v ? ''", prueba: [P07, 'P240'] },
  { id: '1.9.4 espera', que: 'El botón deja de esperar la palabra en un formulario (P240)', archivo: 'codigo/modulos/modal/modal.js', de: '      esperaPalabra(form, ctx);', a: '', prueba: [P07, 'P240'] },
  { id: '1.9.5 combo', que: 'La lista con búsqueda deja de mostrar arriba las más usadas (P251)', archivo: 'codigo/modulos/combo/combo.js', de: 'visibles = [...usadas, ...visibles];', a: 'usadas.length = 0;', prueba: [P07, 'P251'] },
  { id: '1.9.5 escribir', que: 'Las más usadas estorban al buscar: salen también con algo escrito (P251)', archivo: 'codigo/modulos/combo/combo.js', de: 'const usadas = q || !FormKit.masUsadas ?', a: 'const usadas = !FormKit.masUsadas ?', prueba: [P07, 'P251'] },
  { id: '1.9.5 cascada', que: 'Al rehacerse una cascada, su lista pierde las más usadas (P251)', archivo: 'codigo/modulos/mas-usadas/mas-usadas.js', de: 'observa.observe(sel, { childList: true, subtree: true });', a: '', prueba: [P07, 'P251'] },
  { id: '1.9.5 corta', que: 'Las más usadas salen en listas cortas, donde sobran (P251)', archivo: 'codigo/modulos/mas-usadas/mas-usadas.js', de: 'if (opciones.length < minOpciones) return [];', a: '', prueba: [P07, 'P251'] },
  { id: '1.9.6 centro', que: 'En teléfono los diálogos vuelven a pegarse al borde de abajo (P252)', archivo: 'codigo/modulos/modal/modal.css', de: '  inset:0;\n', a: '  inset:auto 0 0 0;\n', prueba: [P07, 'P252'] },
  { id: '1.9.6 vista', que: 'Un aviso fuera de la pantalla se queda donde nadie lo ve (P252)', archivo: 'codigo/js/formkit.core.js', de: "e.scrollIntoView({ block: 'center' });", a: '', prueba: [P07, 'P252'] },
  { id: '1.9.6 llega', que: 'El aviso que llega solo deja de quedar fijo arriba (P252)', archivo: 'codigo/css/nucleo.css', de: '.aviso-llega{position:sticky;', a: '.aviso-llega{', prueba: [P07, 'P252'] },
  { id: '1.9.7 palabra', que: 'El paso deja de decir su estado con palabras (P253)', archivo: 'codigo/modulos/pasos/pasos.js', de: "$('.pasos-estado', b).textContent = estado;", a: '', prueba: [P07, 'P253'] },
  { id: '1.9.7 linea', que: 'La línea que sale de un paso hecho deja de pintarse (P253)', archivo: 'codigo/modulos/pasos/pasos.css', de: '.pasos-item:has([data-hecho]) + .pasos-item::before{background:var(--ok)}', a: '', prueba: [P07, 'P253'] },
  { id: '1.9.7 aviso', que: 'Un correo largo vuelve a ensanchar el aviso de privacidad (P254)', archivo: 'codigo/modulos/modal/modal.css', de: 'font-size:var(--t-md);overflow-wrap:anywhere}', a: 'font-size:var(--t-md)}', prueba: [P07, 'P254'] },
  { id: '1.9.8 borrador', que: 'Lo que esconde una respuesta vuelve a quedar guardado en el equipo (P255)', archivo: 'codigo/js/formkit.core.js', de: 'if (!activo(n) || fuera.has(n)', a: 'if (fuera.has(n)', prueba: [P07, 'P255'] },
  { id: '1.9.8 anterior', que: 'Un borrador anterior vuelve a traer lo escondido (P255)', archivo: 'codigo/js/formkit.core.js', de: "if (envoltura(n) && !activo(n)) pone(n, '');", a: ';', prueba: [P07, 'P255'] },
  { id: '1.9.8 lista', que: 'Un detalle largo vuelve a aplastar el nombre en la lista (P256)', archivo: 'codigo/modulos/combo/combo.css', de: '  flex-wrap:wrap;\n', a: '', prueba: [P07, 'P256'] },
  { id: '1.10.0 tapa', que: 'Al enviar, la contraseña se queda a la vista (P42)', archivo: 'codigo/js/formkit.core.js', de: '{ c.checked = false; verContrasenas(c); }', a: '{}', prueba: [P07, 'P42, P73, 1\\.10\\.0'] },
  { id: '1.10.0 confirmación', que: 'La casilla destapa una contraseña y deja tapada su confirmación (P42)', archivo: 'codigo/js/formkit.core.js', de: "for (const id of casilla.getAttribute('aria-controls').split(' ')) {", a: "for (const id of casilla.getAttribute('aria-controls').split(' ').slice(0, 1)) {", prueba: [P07, 'P42, P73, 1\\.10\\.0'] },
  { id: '1.10.0 código', que: 'El código del correo se rechaza si trae un espacio', archivo: 'codigo/js/validaciones.config.js', de: "normaliza: (v) => String(v ?? '').replace(/[\\s-]/g, ''),\n      valida: (v, a = {}, cfg = CONFIG) => (/^\\d{6}$/", a: "normaliza: (v) => String(v ?? ''),\n      valida: (v, a = {}, cfg = CONFIG) => (/^\\d{6}$/", prueba: [P07, 'código que llega por correo'] },
  { id: '1.10.0 escondida', que: 'La casilla se queda a la vista sin su contraseña', archivo: 'codigo/js/formkit.core.js', de: 'if (e.hidden) return true; return false; });', a: 'if (e.hidden) return false; return false; });', prueba: [P07, 'se esconde con sus campos'] },
  { id: '1.10.2 lista', que: 'La lista desplegable vuelve a quedarse sin límite de ancho (P257)', archivo: 'codigo/css/nucleo.css', de: '.select{position:relative;min-width:0;max-width:100%}', a: '.select{position:relative}', prueba: [P07, 'P257'] },
  { id: '1.10.3 foco', que: 'El foco a lo recién mostrado deja de medirlo antes (P258)', archivo: 'codigo/js/formkit.core.js', de: '    e.getBoundingClientRect();\n    e.focus(opciones);\n', a: '    e.focus(opciones);\n', prueba: [P07, 'P258'] },
  { id: '1.10.3 trae', que: 'Lo que recibe el foco y quedó fuera de la vista ya no se trae: en Safari no se ve la confirmación (P258)', archivo: 'codigo/js/formkit.core.js', de: "&& (r.bottom <= barra || r.top >= global.innerHeight)) e.scrollIntoView({ block: 'center' });", a: ') ;', prueba: [P07, 'P258'] },
  { id: '1.10.4 después', que: 'Lo enfocado se vuelve a traer en el siguiente cuadro y le quita la página a quien ya se desplazó (P258)', archivo: 'codigo/js/formkit.core.js', de: "(r.bottom <= barra || r.top >= global.innerHeight)) e.scrollIntoView({ block: 'center' });", a: "(r.bottom <= barra || r.top >= global.innerHeight)) e.scrollIntoView({ block: 'center' }); requestAnimationFrame(() => { if (e.getBoundingClientRect().bottom <= 0) e.scrollIntoView({ block: 'center' }); });", prueba: [P07, 'P258'] },
  { id: '1.10.3 etiqueta', que: 'La etiqueta de estado en tabla puede medir menos que su texto (P259)', archivo: 'codigo/modulos/estado/estado.css', de: 'min-width:max-content;white-space:nowrap', a: 'white-space:nowrap', prueba: [P07, 'P259'] },
  { id: '1.10.3 consentimiento', que: 'Firefox vuelve a reponer los consentimientos al recargar (P260)', archivo: 'codigo/js/formkit.core.js', de: 'c.checked = c.defaultChecked;', a: ';', prueba: [P07, 'P260'] }
];

/* Copia sin node_modules (se enlaza): fs.cpSync hace caer a Node en Windows con rutas con acentos. */
function copia(origen, destino) {
  mkdirSync(destino, { recursive: true });
  for (const e of readdirSync(origen, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'verificacion') continue;
    const de = join(origen, e.name), a = join(destino, e.name);
    if (e.isDirectory()) copia(de, a); else copyFileSync(de, a);
  }
}

const esPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  const comun = join(tmpdir(), 'formkit-mutaciones');
  const F = join(comun, 'formularios');
  copia(RAIZ, F);
  if (existsSync(resolve(RAIZ, '../guia-visual'))) copia(resolve(RAIZ, '../guia-visual'), join(comun, 'guia-visual'));
  if (!existsSync(join(F, 'node_modules'))) symlinkSync(resolve(RAIZ, 'node_modules'), join(F, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  console.log(`Copia de trabajo: ${comun}\n`);

  /* «verde», «roja» o «colgada». Una prueba que deja algo abierto al fallar (un servidor, por ejemplo) no
     terminaría nunca: --test-force-exit la cierra al acabar y el límite de tiempo la corta si aun así se queda. */
  const LIMITE_MS = 5 * 60 * 1000;
  const corre = (pruebas) => {
    const porArchivo = new Map();
    for (const [archivo, patron] of pruebas) porArchivo.set(archivo, [...(porArchivo.get(archivo) || []), patron]);
    let estado = 'verde';
    for (const [archivo, patrones] of porArchivo) {
      const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', '--test-force-exit', ...patrones.map((x) => `--test-name-pattern=${x}`), archivo], { cwd: F, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: LIMITE_MS, killSignal: 'SIGKILL' });
      if (r.error && r.error.code === 'ETIMEDOUT') return 'colgada';
      const pasan = Number((/(?:#|ℹ) pass (\d+)/.exec(r.stdout) || [])[1] || 0);
      if (r.status !== 0 || !pasan) estado = 'roja';
    }
    return estado;
  };

  /* Control: sin mutar, todas las pruebas usadas pasan. */
  const inicio = Date.now();
  const control = corre(MUTACIONES.map((m) => m.prueba));
  if (control !== 'verde') { console.log(`FALLA · sin mutar, alguna de estas pruebas ${control === 'colgada' ? 'no termina' : 'no pasa'}: primero hay que dejarlas en verde (npm run verificar).`); process.exit(1); }
  console.log(`Control sin mutar: en verde (${((Date.now() - inicio) / 1000).toFixed(0)} s)\n`);

  const verdes = [], colgadas = [];
  for (const m of MUTACIONES) {
    const ruta = join(F, m.archivo);
    const original = readFileSync(ruta, 'utf8');
    if (original.split(m.de).length !== 2) { console.log(`✗ ${m.id}: el texto que muta ya no está igual en ${m.archivo}; actualiza la mutación`); verdes.push(m.id); continue; }
    writeFileSync(ruta, original.split(m.de).join(m.a));
    const t = Date.now();
    let estado;
    try { estado = corre([m.prueba]); } finally { writeFileSync(ruta, original); }
    const dice = { verde: 'SIGUE EN VERDE, la prueba no la detecta', roja: 'la prueba la detecta', colgada: `la prueba no terminó en ${LIMITE_MS / 60000} min: falla sin cerrar lo que abrió` }[estado];
    console.log(`${estado === 'roja' ? '✓' : '✗'} ${m.id} · ${m.que}: ${dice} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
    if (estado === 'verde') verdes.push(m.id);
    if (estado === 'colgada') colgadas.push(m.id);
  }
  const fallas = [verdes.length && `${verdes.length} mutación(es) que ninguna prueba detecta: ${verdes.join(', ')}`, colgadas.length && `${colgadas.length} prueba(s) que se cuelgan al fallar: ${colgadas.join(', ')}`].filter(Boolean);
  console.log(`\n${fallas.length ? `FALLA · ${fallas.join(' · ')}` : `CORRECTO · ${MUTACIONES.length} mutaciones, todas detectadas por su prueba`}`);
  process.exit(fallas.length ? 1 : 0);
}
