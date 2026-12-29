# Historial de cambios

## 1.10.4 · 2026-12-29

**`FormKit.enfoca` no mueve la página después de haber enfocado (P258).** La 1.10.3 comprobaba una segunda vez, en el siguiente cuadro, si lo enfocado quedaba a la vista. Si entretanto la persona ya se había desplazado, la regresaba; en un equipo lento, un clic podía caer fuera de lugar. Lo encontraron las pruebas de Acreditaciones. Ahora se comprueba una sola vez, en el momento, y en Safari la confirmación sigue quedando a la vista.

**Para actualizar.** Sólo `formkit.core.js`. La 1.10.3 no se usa: pasar directo a la 1.10.4.

## 1.10.3 · 2026-12-29

**En Safari la página va hasta el paso nuevo, los errores y la confirmación (P258, FRM-40).** Lo encontró la prueba de Acreditaciones en el motor de Safari: al oprimir «Siguiente» o «Enviar», la persona se quedaba a media página, sin ver el título, el resumen de errores ni «Recibimos tu solicitud». Safari usa el acomodo anterior cuando recibe el foco algo que acaba de aparecer. En Chrome y Firefox no cambia nada.

- **`FormKit.enfoca(elemento, opciones)`, nuevo:** lleva el foco a algo recién mostrado y la página va hasta ahí en todos los navegadores. Lo usan ya el núcleo y los módulos `pasos`, `acuse`, `resultado`, `tabla`, `cambios`, `repetibles` y `paginacion`. Si aun así quedó fuera de la vista (pasa al enviar desde abajo de una página larga, que se acorta), lo trae. Un proyecto lo usa en lugar de `elemento.focus()` cuando muestra algo y lo enfoca en el mismo momento.

**Una etiqueta de estado no se sale de su borde en una tabla (P259).** En Firefox y Safari, entre 768 y 1440 px, el texto rebasaba el borde. Ahora la etiqueta mide al menos lo que su texto. Un proyecto que convierte su tabla en tarjetas y deja partir la etiqueta agrega ahí `min-width:0`.

**Los consentimientos no vuelven marcados al recargar en Firefox (P260).** Firefox repone las casillas al recargar la página. Las de un campo con `data-sin-borrador` regresan, al iniciar el formulario, a como las trae la página: la persona las marca en cada visita, como ya pasaba en Chrome y Safari.

**Para actualizar.** `formkit.core.js` y los módulos anteriores van juntos; aparte, `estado.css`.

**Pruebas.** Tres casos nuevos en `07-correcciones`, con sus mutaciones. Las pruebas corren en Chromium, donde la falla no se ve: comprueban lo que la evita. El resultado se midió además en los motores de Safari y Firefox.

## 1.10.2 · 2026-12-29

**Una lista desplegable ya no se sale de la pantalla en Safari (P257, FRM-61).** Lo encontró la revisión del formulario de denuncia ambiental: en Safari, la caja de la lista crecía con el texto de la opción elegida, arrastraba a los campos vecinos y la página se movía de lado en teléfono. Ahora `.select` tiene límite de ancho. En Chrome y Firefox no cambia nada.

**Para actualizar.** Basta copiar `codigo/css/nucleo.css`.

**Pruebas.** Un caso nuevo en `07-correcciones`, con su mutación. El límite se comprueba en Chromium; que la página no se mueve de lado se midió además en el motor de Safari.

## 1.10.1 · 2026-12-28

- Un campo de contraseña con `data-sin-mostrar` recibe el mismo trato que los demás cuando el proyecto pone su propia forma de mostrarla. No cambia nada a la vista.

## 1.10.0 · 2026-12-27

**«Mostrar contraseña» es una casilla debajo del campo (FRM-30).** Decisión de la Secretaría en Acreditaciones: el botón «Mostrar» iba encima de lo escrito. **Cambia la vista de los sistemas que piden una contraseña.**

- La contraseña nueva y su confirmación comparten una casilla. Campos separados por otra pregunta llevan cada uno la suya.
- Si sus campos dependen de otra respuesta y están escondidos, la casilla también.
- La pone el núcleo, no lleva nombre y no es una respuesta: no se envía ni se guarda. Al enviar, lo escrito se vuelve a tapar. `data-sin-mostrar` la quita, como antes.
- **Para actualizar.** Salen `.contrasena-caja`, `.contrasena-ver`, `[data-ver-contrasena]` y los mensajes `contrasenaOcultar` y `contrasenaLector`; `contrasenaMostrar` dice ahora «Mostrar contraseña». Un proyecto con su propia casilla la quita, junto con `data-sin-mostrar`.

**Formato nuevo: `codigo-correo`.** Los 6 números que el SIA manda por correo. Se aceptan con espacios o guion.

## 1.9.8 · 2026-12-25

**Lo que esconde una respuesta no se guarda en el equipo (P255, FRM-07).** Decisión de la Secretaría desde SIGO: al marcar «No trae número», la pregunta desaparece; si se desmarca, lo escrito sigue ahí, para que un clic por error no cueste nada. Pero mientras está escondido ya no va al borrador (al envío nunca iba): si la página se cierra, no vuelve. Un borrador guardado con una versión anterior tampoco lo trae de regreso.

- **Una prueba para cualquier formulario:** `comprobar-formulario.mjs` recorre cada respuesta de la que depende una pregunta, escribe en todo lo que queda escondido y confirma que no se envía ni se guarda.
- **`FormKit.formulario(form)`, nuevo:** da la instancia de un formulario ya iniciado (`payload`, `valida`, `inventario`).

**El nombre de una lista siempre se lee completo (P256, FRM-19).** En el combo, un detalle largo (cargo e institución) aplastaba el nombre a una letra por renglón y se salía de la lista. Ahora el detalle baja al renglón siguiente cuando no caben juntos.

**Pruebas.** Dos casos nuevos en `07-correcciones`, con sus tres mutaciones. Página nueva: `pruebas/paginas/correcciones-198.html`.

## 1.9.7 · 2026-12-25

**La barra de pasos toma el estilo del SIGO (P253, FRM-02).** Lo pidió la Secretaría al ver la ficha del SIGO. **Cambia la vista de los sistemas que ya usan el módulo `pasos`.**

- **Hecho:** círculo verde con palomita blanca; la línea que sale de él también es verde. **En curso:** número dentro de un anillo verde. **Pendiente:** número en círculo gris. **Con errores:** icono rojo, como antes.
- **El estado va escrito bajo el título**: «Hecho», «En curso», «Pendiente» o «Con errores». El SIGO dice «Sigue» en el paso actual porque muestra un trámite; en un formulario la persona ya está en él.
- El círculo mide 34 px (antes 28) y la línea deja aire en las dos puntas.
- En teléfono no cambia el acomodo: círculos y «Paso X de N · Título». La barra sigue siendo navegable y accesible con teclado.
- **El verde suma un uso:** además de «recibido o guardado», dice «paso hecho». Queda en `tokens.css`.

**Para actualizar.** `pasos.css` y `pasos.js` van juntos. Los mensajes `pasoHecho` y `pasoError` cambian a «Hecho» y «Con errores»; son nuevos `pasoActual` y `pasoPendiente`. Quien pinte la barra con su propio código agrega `<span class="pasos-estado">` dentro de `.pasos-etq`.

**El aviso de privacidad ya no se desplaza de lado en teléfono (P254).** Un correo o una dirección web larga ensanchaba la ventana, que desde la 1.9.6 es más angosta. `.priv-parrafo` parte ahora esas palabras. Lo encontró la revisión del formulario de denuncias.

**Pruebas.** Dos casos nuevos en `07-correcciones`, con sus tres mutaciones.

## 1.9.6 · 2026-12-25

**Un aviso siempre se ve (P252, FRM-40).** Lo pidió la Secretaría desde SIGO: algunos avisos salían hasta abajo, sin foco, y a la mitad de un formulario podían pasar inadvertidos. **Cambia la vista de los sistemas que ya usan el estándar: en teléfono, los diálogos van al centro y no pegados al borde de abajo.**

- **Diálogos al centro en teléfono** (`modal.css`), con el mismo pie fijo y la misma ✕ de siempre.
- **La página va hasta el aviso.** `FormKit.aviso` y `FormKit.anuncia(texto, { visible })` comprueban si el aviso quedó fuera de la pantalla y, si es así, lo llevan al centro. El foco no cambia, salvo con `foco: true`.
- **`FormKit.aviso(lugar, { llega: true })`, nuevo:** para lo que aparece solo mientras la persona escribe. Queda fijo arriba con su ✕, no quita el cursor y no tapa el campo enfocado. Lo usan ya los dos avisos de «otra pestaña» del borrador. Mensaje nuevo: `avisoQuitar`.

Un sistema con avisos propios fuera del paquete debe cumplir la regla por su cuenta: FRM-40 dice cuándo mover el foco, dónde va el que llega solo y cuánto dura.

**Pruebas.** Tres casos nuevos en `07-correcciones`, con sus mutaciones. Página nueva: `pruebas/paginas/correcciones-196.html`.

## 1.9.5 · 2026-12-24

**«Las más usadas», arriba de una lista larga (P251, FRM-93).** Lo pidió la Secretaría desde SIGO: quien turna oficios elige casi siempre entre las mismas áreas y las buscaba cada vez. Con el módulo nuevo `mas-usadas` y `data-mas-usadas` en el campo, la lista abre con un grupo corto de lo que más elige esa persona ahí y, debajo, la lista completa en su orden de siempre. Funciona en `combo`, en un `<select>` del núcleo y en los de una cascada. Ninguna opción queda elegida; al escribir en el combo salen sólo los resultados.

El uso lo da cada sistema en `window.FORMKIT_MAS_USADAS`, por persona y por campo; el módulo no cuenta, no guarda nada en el dispositivo ni agrega nada al envío. Ajustes en `FORMKIT_CONFIG.masUsadas`: tres opciones, desde dos usos y en listas de 8 o más. Mensajes nuevos: `masUsadas`, `masUsadasTodas` y `masUsadasAnuncio`.

**Un sistema que no lo activa no cambia:** sin el módulo o sin el atributo, las listas se ven igual que en la 1.9.4.

**Pruebas.** Tres casos nuevos en `07-correcciones`, con sus cuatro mutaciones. Página nueva: `pruebas/paginas/correcciones-195.html`.

## 1.9.4 · 2026-12-24

Cinco fallas y tres mejoras que el Sistema de acreditaciones de poda y dictaminación resolvía por su cuenta con la 1.9.3. **Dos cambian la vista de los sistemas que ya usan el estándar: la franja de la revisión (P238) y los títulos sin recuadro (P239).** Las claves son las del proyecto, salvo P240: allá es P234, número que aquí ya tiene el módulo «ocr».

### Fallas

**Los botones fijos de un diálogo largo ya no tapan el campo (P248, WCAG 2.4.11).** Al llegar con Tab a un campo de abajo, el diálogo se detenía con el campo detrás de los botones; en teléfono quedaba tapado por completo. Ahora se desplaza hasta librarlos: `modal.js` mide el alto real del pie (`.dialogo-acciones` o `.dialogo-cierre`), sean uno, dos o tres botones apilados. Al tocar o hacer clic no se mueve, para no perder el toque.

**`FormKit.abreDialogo(dialogo, { foco })` (P249).** El módulo cuidaba el foco sólo en los diálogos que abre él; si la página usaba `showModal()`, caía en la ✕ y un Enter de más lo cerraba. La función nueva lo lleva a donde se le pida o al título (sin `.dialogo-titulo`, al primer encabezado o al diálogo mismo), y le pone su ✕ a un diálogo creado después de cargar la página.

**«Girar esta hoja» va arriba de la hoja (P246).** Desde la 1.9.2 iba encima de su esquina (P227), donde suelen ir el folio o la fecha. Sigue siendo sólo un icono; cada hoja baja 48 px para dejarle lugar.

**El nombre del documento se lee completo en un visor angosto (P247).** En una columna de 450 px se cortaba («Comprobante de e…») en lugar de bajar los iconos.

**La versión coincide y las filas valen sólo en su renglón (P250).** `validaciones.config.js`, y con él `FormKit.version`, decía 1.9.2 en la 1.9.3; `npm run verificar` compara ahora los nueve lugares que la dicen (`herramientas/version.mjs`). Además, `.etiqueta`, `.ayuda`, `.control`, `.err` y las piezas de `combo`, `fecha` y `sugerencia` se iban a una fila fija en la rejilla de cualquier sistema; ahora sólo dentro de `.fila`, `.fila-3` y `.fila-2-1`. Si un sistema usaba esas filas en una rejilla propia, debe declararlas.

### Mejoras

**La revisión distingue cada sección (P238).** El título era gris y pequeño y se perdía frente a los datos, que van en negritas: ahora va en guinda y negritas sobre una franja guinda claro. Par de contraste nuevo C60.

**Un título que recibe el foco no lleva recuadro azul (P239).** Al enviar con el teclado, el título del acuse, del paso o del resultado se enmarcaba y parecía un error. El foco y el anuncio al lector de pantalla no cambian; los controles conservan su anillo.

**Confirmación escrita (P240, FRM-38).** Para lo que no se deshace: «Para confirmar, escribe CANCELAR». `FormKit.confirma(…, { palabra: 'CANCELAR' })` o, en un formulario propio, un campo con el formato nuevo `palabra` y `data-palabra`. El botón espera la palabra, pulsarlo antes dice qué falta, y se comprueba otra vez al enviar y en el servidor. Mensajes nuevos: `palabraEtiqueta`, `palabraAyuda` y `fmtPalabra`; `docs/06` trae sus textos de usted.

**Pruebas.** Doce casos nuevos en `07-correcciones` y uno en `06-servidor-y-herramientas`, con sus trece mutaciones; el caso de P227 cambia, porque P246 mueve el botón. Dos mutaciones de versiones anteriores que ya no servían («1.8 ancho» y «1.9.2 oculto») quedan al día. Página nueva: `pruebas/paginas/correcciones-194.html`.

## 1.9.3 · 2026-12-23

Dos piezas y una corrección que pidió SIGO en su segunda vuelta, autorizadas por la Secretaría en el tablero de control del proyecto.

**Un renglón con fecha u hora se parte según su espacio, no el de la ventana (P235, FRM-88).** Con el visor de PDF abierto, el formulario de SIGO medía la mitad de la pantalla y el botón «Ahora» se salía de su recuadro: el estándar ponía el control y su botón en fila, y dos fechas lado a lado, según el ancho de la ventana. Ahora el control y «Hoy» o «Ahora» comparten renglón mientras quepan (el botón baja a todo lo ancho si no) y un `.fila` o `.fila-3` con fechas pone sus campos lado a lado sólo si a cada uno le caben. Tokens nuevos `--ancho-fecha-min` y `--ancho-fila-fecha-min`. La prueba nueva angosta el formulario dentro de una ventana ancha, como lo hace un visor.

**Lo que llena el sistema se ve como sugerencia: módulo nuevo «sugerencia» (P236, FRM-92).** En SIGO, el área a la que se turna, el cargo de quien firma o el plazo llegaban llenos y se veían igual que lo escrito por la persona; se enviaban sin revisar. El módulo, opcional, pone el control en azul con contorno punteado y debajo «Sugerencia: revísala.» con el motivo, enlazada al control para el lector de pantalla; en cuanto la persona cambia el dato, la marca se quita (acomodar espacios o mayúsculas no cuenta). Con `data-sugerencia="motivo"` en el HTML o `FormKit.sugiere(campo, motivo, valor)` desde la página; `FormKit.sugerido()`, `FormKit.quitaSugerencia()` y el evento `formkit:sugerencia-quitada`. La subrejilla de los renglones gana una fila (etiqueta, ayuda, control, sugerencia, error), que mide 0 si no hay sugerencia. Mensaje nuevo `sugerencia`.

**La hora se puede elegir de una lista (P237, FRM-20).** Para citas u horarios de atención, `<select data-hora-cada="15" data-hora-desde="08:00" data-hora-hasta="20:00">` en un campo con `data-formato="hora"`: el módulo fecha pone «Elige la hora» y las horas, y «Ahora» elige la más cercana; fuera del horario de la lista lo dice en lugar de elegir un extremo. `horasCada()` de `validaciones.config.js` calcula las horas en el navegador y en `esquema-desde-html`, para que el servidor admita exactamente las mismas. Mensajes nuevos `horaElige` y `horaFueraDeLista`.

## 1.9.2 · 2026-12-22

Seis fallas, tres piezas (una de ellas, el módulo «ocr») y una indicación que pidió SIGO (Sistema Integral de Gestión de Oficios) al armar su registro de oficios sobre el estándar.

**Un campo oculto ya no se mide con 0 de ancho (P222, FRM-88).** Dentro de un plegable cerrado o de una pregunta condicional, el campo mide 0 de ancho: el núcleo decidía que su texto «no cabe» y lo mandaba al renglón completo, y al abrirse la calculadora de término, «3» y «Horas» salían en dos renglones. Ahora el campo oculto no se decide; se mide al abrirse el `<details>` (evento `toggle`, escuchado en captura) y, tras cualquier cambio, se vuelven a medir todos los campos en renglón, porque el cambio pudo mostrar los que estaban ocultos.

**`auditar-campos` avisa de una clase de módulo mal escrita (D8, P223).** La calculadora usaba `acordeon` y `acordeon-titulo`, que no existen (el módulo acordeón usa `plegable`): se veía como texto suelto y ni axe ni el navegador lo dicen. D8 marca cada clase con nombre de módulo del estándar (`acordeon`, `combo-…`) que no definen sus hojas, ni el contrato HTML de sus comentarios, ni sus scripts, ni las hojas y estilos de la propia página.

**La lista con búsqueda y la fecha con «Hoy» alinean en un renglón (P224).** La subrejilla del núcleo pone `.control`, `.select` y `.control-grupo` en la fila del control, pero no `.combo` ni `.fecha-grupo`: junto a un campo con ayuda, la caja de Institución quedaba unos 120 px más abajo que la de Cargo. Ahora `combo.css` y `fecha.css` los ponen en esa fila (dentro de `@supports`, como el núcleo).

**El visor gira una sola hoja (P226).** Cada hoja de un PDF trae «Girar esta hoja» (con nombre «Girar la hoja N» para el lector): el plano o la tabla que vino de lado se endereza sin girar el resto; «Girar» de la barra sigue girando todas. `FormKit.visor.giro()` y el evento `formkit:visor-giro` dicen cómo quedó, para que el sistema guarde el PDF derecho. Mensajes nuevos: `visorGirarHoja` y `visorGirarHojaNombre`.

**Barra del visor compacta, oscura y solo con iconos (P227).** Como la de un visor de PDF de navegador: nombre del documento, página actual, alejar, porcentaje (que al tocarlo vuelve a 100 %), acercar, girar todas las hojas, abrir en otra pestaña (para descargar o imprimir) y cerrar, todos de 44 px con su nombre para el lector y su `title`. «Girar esta hoja» pasa a un icono sobre la esquina de cada hoja. Iconos nuevos en el catálogo: `i-menos`, `i-girar`, `i-ajustar` (33 en total). Par de contraste nuevo C53 (blanco sobre gris, 4.5). El marcado anterior (`.visor-cabeza`) sigue funcionando.

**La pregunta «¿Descartar lo capturado?» ocupa todo el ancho (P228).** En la franja del borrador, el aviso de confirmación se encogía a su contenido y quedaba cortado en una columna; dentro de un `.visor-area`, la franja además ocupaba solo la celda del formulario. Ahora la confirmación baja a su propio renglón a todo lo ancho y la franja abarca todas las columnas del área.

**Visor dentro de un marco (P229).** El contrato del visor dice cómo mostrar un formulario con visor dentro de otra página: el marco mide el alto de la pantalla y se desplaza por dentro, para que el visor quede fijo con `position:sticky`. SIGO seguía el desplazamiento con código y el visor destellaba.

**El primer clic después de corregir un error ya no se pierde (P230).** Con el resumen de errores a la vista, se elegía el último dato de una lista y, sin salir del campo, se pulsaba el botón: el campo validaba al perder el foco, el resumen se quitaba, el botón subía entre que se oprimía y se soltaba, y el clic caía en vacío. Había que pulsar dos veces («Avisar que una parte le toca a otra área», en SIGO). Ahora, mientras se está pulsando, el resumen espera y se quita después del clic.

**Todo diálogo trae la ✕ arriba y su salida de abajo queda a la vista (P231).** Unos diálogos se cerraban con «Cerrar» al pie, que en uno largo obligaba a bajar, y el visor con una ✕ arriba. Ahora el módulo modal agrega a cada `dialog.dialogo` una ✕ arriba a la derecha (`.dialogo-x`, 44 px, nombre «Cerrar», mensaje `dialogoCerrar`), y en las confirmaciones la ✕ equivale a «Volver sin cambios». Al abrir, el foco va al título (no a la ✕, por GEO-60: un Enter de más cerraba la ventana, ni al pie de un diálogo largo). El pie (`.dialogo-acciones`, `.dialogo-cierre`) queda fijo abajo en los diálogos largos. Si el HTML ya trae su `.dialogo-x`, se respeta.

**Botones suaves por lo que hacen (P232).** En SIGO todo era guinda y editar, anular o devolver se distinguían solo por el texto. Para un renglón o una ficha con varias acciones hay variantes suaves: `.btn-confirma-suave` (recibir, recuperar), `.btn-peligro-suave` (anular, cancelar), `.btn-regreso-suave` (devolver, reabrir, deshacer) y `.btn-neutro-suave` (editar o corregir un dato); ver e imprimir siguen como enlace-botón. Si la acción principal confirma lo recibido, su botón relleno puede ser verde (`.btn-confirma`). FRM-34 lo dice; pares de contraste nuevos C54 a C59.

**El botón para elegir archivos dice en su nombre todo lo que se ve (P233).** El límite («Un archivo de hasta 100 MB») se veía en el botón pero no estaba en su nombre accesible, y quien usa control por voz no podía nombrarlo (axe, `label-content-name-mismatch`; lo encontró la auditoría de SIGO). Ahora el nombre incluye la etiqueta, el texto y el límite.

**Copiar texto de un PDF escaneado: módulo nuevo «ocr» (P234).** En SIGO, los oficios llegan escaneados y su número o sus párrafos no se podían copiar. El módulo, opcional y sobre el visor, agrega a la barra «Copiar texto de una zona»: se dibuja un recuadro sobre la hoja (o «Toda la hoja N», sin dibujar) y Tesseract.js reconoce el texto en el mismo equipo, sin servicios externos. La zona se vuelve a pintar a 300 ppp con el giro que se ve (a la resolución de pantalla el reconocimiento falla), y el texto queda en un cuadro editable con la advertencia de revisarlo. Se carga al primer uso (unos 14 MB). Bibliotecas nuevas en `vendor/`, del registro de npm con su suma: tesseract.js 7.0.0 y tesseract.js-core 7.0.0 (Apache-2.0) y el modelo de español @tesseract.js-data/spa 1.0.0 (MIT). `FormKit.visor.documento()` da el PDF que se ve. Icono nuevo `i-texto` (34 en total); configuración `FORMKIT_CONFIG.ocr`; 20 mensajes `ocr…`; evento `formkit:ocr-texto`.

**Pruebas.** Diez casos nuevos en `07-correcciones` (P222, P224, P226, P227, P228, P230, P231, P232, P233 y P234) y uno en `08-auditoria` (P223, D8), con sus doce mutaciones. Página nueva de prueba: `pruebas/paginas/pulsacion.html`.

## 1.9.1 · 2026-12-19

**El servidor aplica el mismo total que el navegador a un campo de un archivo (P154).** La 1.9.0 hizo que, con `data-max="1"` y sin `data-total-mb`, el navegador tomara como total el máximo por archivo; `validar.mjs` seguía aplicando los 25 MB por omisión y rechazaba lo que el navegador ya había aceptado (un PDF de 26 MB en un campo de 30 MB). Ahora los dos aplican la misma regla.

**Descartar el borrador tras recargar vuelve a la primera entrada del formulario (P221).** La 1.9.0 corrigió «Recuperar»; al «Descartar», el primer paso se abría en la entrada recargada y «Atrás» llevaba a pasos que ya no tenían datos, sin cambiar nada (Trámite → Trámite en el Sistema de acreditaciones). Ahora regresa a la primera entrada del formulario, y «Atrás» sale de él.

**Pruebas.** Dos casos nuevos (uno en `06-servidor-y-herramientas`, uno en `08-auditoria`) y sus dos mutaciones.

## 1.9.0 · 2026-12-19

Lo que el Sistema de acreditaciones de poda y dictaminación resolvía por su cuenta, para que lo corrija el estándar (propuesta del 18 dic 2026). Tres bloques: **A**, lo que podía guardar un dato equivocado o mandar dos envíos; **B**, accesibilidad; **C**, acomodo, herramientas y dos piezas nuevas.

### Bloque A: datos y envío

**Lo pegado se limpia antes de medir el largo (P152, P155).** En CURP, RFC, folio fiscal y fecha día/mes/año, lo pegado pierde espacios, guiones y puntos y sólo después se corta en `maxlength`. Antes el navegador cortaba primero: « PUEF 900515-HDFRJL04 » perdía letras y « 2026 - 10 - 21 » se convertía en otra fecha válida. La fecha `DD-MM-AAAA` pegada también se reconoce. Cada formato declara su `limpiaPegado`.

**PDF con contraseña (P153).** Se rechaza al cargarlo, con el motivo («el PDF tiene contraseña y nadie podría abrirlo»): el visor y quien revisa no podían abrirlo. `validar.mjs` exporta `pdfCifrado(bytes)` para repetir la revisión en el servidor sobre los bytes recibidos.

**La lista con opción de escribir valida su formato (P156).** Un combo `data-libre` con `data-formato` ya no acepta cualquier cosa: lo escrito se valida con el formato, como en cualquier campo. El servidor ya lo hacía.

**Varios botones de envío (P157).** Mientras se envía, todos los botones de envío del formulario quedan ocupados y el que se pulsó dice «Enviando…». Antes sólo el primero se veía ocupado (el doble envío ya lo impedía la 1.6).

**Rechazo con mensaje y enlace (P158).** Un rechazo del servidor `{mensaje, enlace: {href, texto}}` se muestra con sus palabras y su enlace en el aviso de envío, no como «No se pudo enviar». El enlace sólo se pinta si va a una página `http(s)`.

### Bloque B: accesibilidad

**Texto de ejemplo con contraste (P173).** El marcador de posición (`placeholder`) usa `--gris-cl`: el del navegador quedaba bajo 4.5:1 sobre el fondo de error y el de solo lectura. Pares nuevos C51 y C52.

**Bajada a 16 px (P182).** `.bajada` pasa de `--t-md` (14 px) a `--t-base`. Las ayudas ya iban a 14 px.

**Línea de datos sin desborde (P187).** Cada `.linea-datos-item` pasa completo al renglón siguiente y solo se parte el que no cabe ni en un renglón entero. Con `nowrap` se desbordaba a 320 px o con el espaciado de texto de WCAG 1.4.12.

**Visor sin anuncios repetidos (P181).** El acercamiento y el contador de hojas ya no son regiones vivas (`aria-live="off"`, también si el HTML del proyecto dice `polite`): al cargar cada documento se anunciaban. Se anuncia el acercamiento que pide la persona («Acercamiento: 125 %.»).

**«Borrador guardado» una vez (P186).** El indicador se ve en cada guardado y se anuncia la primera vez (otra vez tras descartar el borrador). Como región viva sonaba en cada tecla. Las plantillas ya no le ponen `aria-live`.

**Resumen de errores leído una vez (P188).** Recibe el foco como siempre, pero es un grupo nombrado por su título (`role="group"`, `aria-labelledby`), sin `role="alert"`, que lo hacía leer dos veces. FRM-28 cambia en ese punto.

**«Atrás» tras recargar con borrador (P221).** Al recuperar o descartar el borrador, el paso se abre en la entrada actual del historial, sin agregar otra. Antes, «Atrás» regresaba a la misma pantalla y parecía no hacer nada.

**Lista libre con «Usar «…»» (P225).** En un combo `data-libre`, mientras lo escrito no coincide con ninguna opción, la última fila es «Usar «…» (no está en la lista)», elegible con el teclado y contada en el anuncio de resultados. Antes nada lo decía hasta que lo escrito ya no coincidía.

**Tope previo para fotos (P166).** Una foto que pesa más de `archivos.optimiza.topePrevio` veces el máximo (4 por omisión) se rechaza sin leerla: leerla completa podía trabar el teléfono.

### Bloque C: acomodo, herramientas y piezas nuevas

**Un solo archivo, su propio total (P154).** Con `data-max="1"` y sin `data-total-mb`, el total es el máximo por archivo (`data-mb`). Antes un campo de un archivo de 30 MB rechazaba uno de 26 MB por el total de 25 MB por omisión.

**Roboto 600 (P174).** `--peso-semi` se usa en textos de Roboto (estados, chips, rótulos de revisión) y el estándar no traía ese peso: el navegador pintaba 700. Se suma `roboto-latin-600-normal.woff2` (22 KB, `@fontsource/roboto` 5.3.1). Esos textos se ven un poco menos gruesos que antes, como se diseñaron.

**Movimiento reducido sin transiciones (P176).** Con `prefers-reduced-motion: reduce` las transiciones son `none`, no de duración casi nula.

**El marco de la tabla contiene lo que sólo oye el lector (P178).** `.tabla-marco` es `position: relative`: un `.solo-lector` de una celda ya no desborda la página (891 px en una ventana de 768).

**El visor cierra la carga anterior cuando termina (P220).** Al cambiar de documento, la carga del PDF anterior se cierra cuando acaba, bien o mal, en lugar de a media carga, y repintar al acercar, girar o cambiar el ancho ya no deja promesas rechazadas sin atender. En el proyecto, abrir documentos seguidos dejaba «Worker was terminated» como error de la página; en las pruebas del estándar no se reprodujo, así que la prueba nueva lo vigila pero no tiene mutación.

**Auditor de CSS con todas sus reglas para un proyecto (P175).** `auditor-css.mjs --config=ruta/auditor-css.config.json` aplica A01 a A16 a las hojas de un proyecto, con su propia lista de hojas y de dónde se usan; `variablesExternas` cuenta como definidas las variables de la copia del estándar. Con rutas sueltas, A09, A13, A14, A15 y A16 siguen sin aplicarse, pero ahora el auditor lo dice en lugar de dar «CORRECTO» en silencio.

**Pieza nueva: «te toca actuar» atrasada (P191).** `<span class="estado estado-atencion" data-plazo="atrasada">12 días · atrasada</span>`: el plazo venció. Va en rojo, con el icono de alerta de su familia y la palabra que lo dice; con colores forzados, borde más grueso. No es «cerrado sin éxito». `FormKit.estado(el, { plazo: 'atrasada' })` la pone y `{ plazo: null }` la quita. Contraste: par C49.

**Pieza nueva: botón compacto (P192).** `.btn-compacto`, para las acciones de cada fila de una tabla: 44 px en teléfono y pantalla táctil, `--objetivo-compacto` (32 px) en computadora con ratón, a su medida y centrado en la fila. AA (2.5.8) pide 24. La tabla de la guía visual lo usa en «Ver».

**Pruebas.** Diecinueve casos nuevos: cinco del bloque A, cuatro del B y seis del C en `07-correcciones` (sobre `pruebas/paginas/correcciones-19.html` y la guía visual), tres del B en `08-auditoria` y uno del C en `06-servidor-y-herramientas`. Veinte mutaciones nuevas en `npm run mutaciones` (la de P134 se ajustó a la regla nueva de la línea de datos).

**Si tu proyecto** limpiaba lo pegado antes de la escritura guiada, subía los `maxlength` para que cupiera lo pegado, rechazaba por su cuenta los PDF con `/Encrypt`, validaba el formato de un combo libre, bloqueaba a mano el segundo botón de envío, pintaba él mismo el mensaje de un rechazo, coloreaba el marcador de posición, partía las líneas de datos, anunciaba «Borrador guardado» por su cuenta, rodeaba el historial al recuperar el borrador, declaraba a mano el total de un campo de un archivo, ponía `position: relative` al marco de la tabla, filtraba «Worker was terminated» en sus pruebas, pintaba en rojo la etiqueta atrasada o tenía un botón chico propio para las tablas, puede quitarlo al pasar a la 1.9.0 (la etiqueta atrasada y el botón compacto, cambiándolos por los del estándar). Si comparaba en sus pruebas `role="alert"` en el resumen de errores, ahora es `role="group"`.

## 1.8.0 · 2026-12-02

Reglas de interfaz aprendidas en los sistemas de captura interna de la Secretaría, aprobadas el 2 dic 2026 para subirse al estándar en lugar de resolverse en cada proyecto. Dos módulos nuevos, cuatro piezas del núcleo, una vista en la tabla y la ortografía de «solo».

**Cambios sin guardar (módulo nuevo `cambios`, FRM-89).** Un diálogo de captura con `data-cambios` toma su huella al abrirse; si al cerrarlo (Escape, botón o clic fuera) cambió, muestra dentro una barra ámbar con «Seguir editando», que recibe el foco, y «Cerrar sin guardar». Tras un envío recibido la huella se vuelve a tomar. Un formulario de página con `data-cambios` pide confirmación al navegador antes de salir.

**Aviso de operación en curso (módulo nuevo `trabajando`, FRM-90).** `FormKit.trabajando()` y `FormKit.trabajando.durante(promesa)`: aviso grande al centro y encima de todo mientras una operación tarda, que no se cierra con Escape ni con un clic; hoja con flecha que sube para archivos y círculo que gira para lo demás, sin animación con movimiento reducido. El éxito va en el mismo lugar, con palomita, y se quita solo o con un clic. Si la operación falla, el aviso se quita y el error va donde siempre.

**Núcleo.**
- El texto largo crece solo hasta el 60 % del alto de la pantalla (`field-sizing: content` con respaldo) y solo después aparece la barra (FRM-15). Antes crecía sin tope.
- Un campo de una línea que comparte renglón y cuyo texto ya no cabe se ensancha al renglón completo y lleva el texto en `title` (`data-ancho-completo`, FRM-88 nueva).
- `FormKit.textoBoton()` cambia el texto de un botón sin quitarle el icono. «Enviando…» borraba el icono del botón de enviar y, al regresar, el botón volvía sin él (FRM-37).
- Cada archivo listo dice «Se subirá al enviar · peso», no solo el peso: lo elegido todavía no sube (FRM-52). Una captura interna que guarda lo cambia a «al guardar» en la configuración.

**Tabla.** Menú «Ordenar por» (`select data-tabla-ordenar`) con las vistas que se usan: por columna o por un dato de la fila que no se muestra (`data-atributo`, como «editados recientemente»). Se conserva al repintar y se sincroniza con el orden por encabezado (FRM-91 nueva).

**«solo» sin tilde en la pantalla (FRM-73).** Los mensajes, las plantillas y los comentarios del código dicen «solo», como pide la ortografía vigente («Escribe solo números»). Los documentos conservan su redacción.

**Guía visual.** Fichas vivas de «Cambios sin guardar» y «Aviso de operación en curso»; la tabla de muestra trae «Ordenar por». La casilla «es una consulta o captura interna» de «¿Qué necesito?» suma los dos módulos.

**Pruebas.** Siete casos nuevos en `07-correcciones`, sobre la página nueva `pruebas/paginas/correcciones-18.html`, y cinco mutaciones nuevas en `npm run mutaciones`. Se pusieron al día dos mutaciones cuyo texto ya no existía desde 1.7.0 (P38 y A1-14 servidor).

**Si tu proyecto** pintaba su propio «Cargando…» al centro, cambiaba el texto del botón con `textContent`, preguntaba con `confirm()` antes de cerrar un diálogo o comparaba a mano si el formulario había cambiado, puede quitarlo y usar estas piezas. Si comparaba en sus pruebas el texto «sólo» de un mensaje del estándar, ahora es «solo».

## 1.7.0 · 2026-11-04

Lo que encontró el Control de compensaciones ambientales (DGEIRA), aprobado por la Secretaría el 3 nov 2026 para subirse al estándar en lugar de rodearse en el proyecto. Ocho cambios: tres piezas nuevas en el núcleo, tres fallas corregidas, una variante de estilo y una bandera de la herramienta de comprobación.

**Ajustes al escribir (núcleo, nuevos).**
- `data-mayusculas`: el texto se ve y se guarda en mayúsculas mientras se escribe, sin mover el cursor (razones sociales, nombres de proyecto, oficios, nomenclaturas). También al elegir de una lista con búsqueda. `validar.mjs` repite la conversión. El módulo `identificadores` sigue igual para CURP, RFC y folio, que además quitan espacios.
- `data-enteros`: sólo dígitos; lo demás se descarta al escribir o pegar, con teclado numérico en el teléfono. El navegador y el servidor exigen un entero («Escribe un número entero, sin decimales.»).
- `data-miles`: al salir del campo el número se ve con separador de miles (`20,000.50`), también cuando lo escribe la página y avisa con `change`; lo que se valida, se guarda en el borrador y viaja va sin comas. En estos campos la coma sólo separa miles. Antes, quien escribía «12,500» recibía el error de «sin comas».
- Los tres campos numéricos (`data-enteros`, `data-miles`) son números aunque no declaren `data-formato`.

**Unidad antes del número y anillo de foco (núcleo).** `.control-unidad-antes` pone la unidad a la izquierda (signo de pesos). El control pierde la esquina del lado donde se une con la unidad. El anillo de foco rodea ahora el grupo completo: sobre el control solo, se encimaba en la unidad.

**Condiciones dentro de grupos repetibles en el servidor (falla).** `validar.mjs` evaluaba la condición `grupo.#.campo=A` sin sustituir la fila: la condición nunca se cumplía y el campo de cada fila no se exigía ni se validaba. Ahora cada fila se lee con sus propios campos, y lo que llega de una fila cuya condición no se cumple se descarta con una señal, como en los campos sueltos. Con 1.6.4, `{g.0.tipo: "A"}` sin cantidad pasaba sin error.

**Pestañas anidadas (falla, módulo `pestanas`).** El grupo externo tomaba también las pestañas del grupo interno: al elegir una interna, ocultaba su propio panel. Cada grupo atiende ahora sólo las pestañas de su lista.

**Catálogo que llega después (módulo `combo`).** La lista leía el catálogo una sola vez, al armarse: uno que llegaba del servidor después no aparecía. Ahora se lee en cada búsqueda, el aviso de «no cargó la lista» se quita solo cuando llega, y `FormKit.combo.recarga()` lo revisa sin esperar a que la persona escriba.

**`comprobar-formulario --apps-script`.** En Google Apps Script (HtmlService) no hay archivos estáticos: los `<script>` y `<style>` van dentro del HTML por diseño de la plataforma. Con la bandera, esos dos quedan como aviso y no como falla; `style=` y los manejadores en línea (`onclick=`) siguen fallando. Sin la bandera, la herramienta señala ahora también los `<style>` dentro de la página.

**Guía y documentos.** En la ficha de campos numéricos: monto con signo de pesos antes y separador de miles, razón social en mayúsculas y piezas con sólo enteros. `docs/06` documenta los tres atributos y la unidad visible.

**Pruebas.** Seis casos nuevos en `07-correcciones`, sobre la página nueva `pruebas/paginas/correcciones-17.html`: ajustes al escribir con el dato limpio en el envío, unidad y anillo de foco, pestañas anidadas, catálogo tardío, condiciones de repetibles en el servidor (fallaba con 1.6.4) y la bandera `--apps-script`.

**Si tu proyecto** convertía a mayúsculas, filtraba dígitos o quitaba comas con código propio, puede quitarlo y usar los atributos. Si pedía los datos antes de iniciar el formulario sólo para que la lista con búsqueda los tomara, ya no hace falta. Si validaba en el servidor condiciones de filas repetibles con una conversión propia, ya no hace falta.

## 1.6.4 · 2026-10-27

Corrección que trae la Secretaría de los proyectos que ya usan el estándar (decisión del 27 oct 2026): el estándar da los campos completos, y dónde va cada uno en la página lo decide quien arma.

**FRM-13 · La acomodación es de quien arma.**
- La regla decía que sólo los «datos hermanos» (nombre y apellidos, un dato y su confirmación) van juntos en un renglón y que «lo demás va en una columna, aunque sea corto». En los proyectos eso dejaba todos los formularios en una sola columna. Ahora cuántas columnas tiene la página, qué campos comparten renglón, el orden de los bloques y el ancho son decisión de diseño de quien arma el formulario. «Un dato, un campo» sigue igual: lo que se usa por separado se pide por separado.
- `.fila`, `.fila-3` y `.fila-2-1` sirven para cualquier grupo de campos (en escritorio alinean los controles; en teléfono se apilan solos). Una rejilla propia va en la hoja del proyecto, escrita desde el teléfono hacia arriba.
- Lo único fijo, porque no es diseño sino accesibilidad: a 320 px nada se desplaza a los lados, y lo que se ve va en el orden del código, que es el del teclado y el del lector de pantalla (sin `order`, filas o columnas invertidas ni `tabindex` positivo).
- `comprobar-formulario.mjs` revisa ese orden a los cuatro anchos: dice qué campo o bloque se ve fuera de su lugar y a qué ancho, y señala el `tabindex` positivo. Sólo mira campos y bloques de campos: la barra de acciones del estándar pone a propósito el botón principal arriba en teléfono (FRM-34).
- **FRM-46**: la dirección ya no «va primero»; se pide también escrita y el mapa nunca es la única vía. Dónde va el mapa lo decide quien arma.
- Guía visual: ficha nueva «Acomodar los campos en la página» en el núcleo, con una acomodación de muestra (dos bloques lado a lado y dos campos que no son partes de un mismo dato en un renglón); se quitó el par «sí / no» que presentaba la columna única como error. Los comentarios de las plantillas y de los bloques listos dicen que su acomodación es un ejemplo.
- La skill `formulario-sia` y las instrucciones del proyecto de claude.ai ya no piden una sola columna: preguntan cómo se quiere acomodar la página y, si no se dice, proponen una y la confirman.

**Pruebas.** Un caso nuevo en `07-correcciones`: una página con dos bloques lado a lado y campos que no son hermanos en un renglón pasa `comprobar-formulario`; la misma página con un bloque movido por `order` y un `tabindex` positivo no pasa, y dice qué se movió y a qué ancho (con 1.6.3 pasaba). `npm run mutaciones` suma esa revisión: 17 mutaciones.

**Si tu proyecto** puso campos en una sola columna sólo porque la regla lo pedía, ya puede acomodarlos como se decida. Si usa `order`, `row-reverse` o `tabindex` positivo para acomodar campos, hay que quitarlos: `comprobar-formulario` ahora lo señala.

## 1.6.3 · 2026-10-20

Sexto bloque de la auditoría del 19 oct 2026: documentos, pruebas y entrega. Cada hallazgo lleva su clave del informe. Las decisiones de la Secretaría que aplica: las pruebas corren solas en GitHub y antes de guardar (10), D1 a D9 confirmadas (16), el guinda no va en avisos ni junto a un error (21) y el presupuesto de peso y velocidad con los archivos juntos en producción (22).

**Peso y velocidad (D4-01, decisión 22, FRM-87 nueva).**
- Las plantillas cargaban 43 archivos por separado: la de por pasos tardaba 18.8 s en estar lista con 3G. En producción, las hojas y los guiones del estándar que carga una página van juntos en un archivo de cada uno y sin comentarios: `node herramientas/juntar.mjs mi-formulario.html carpeta` los arma y dice qué etiquetas poner (la configuración propia, Leaflet y el catálogo se quedan). Las dos plantillas ya están juntas en `dist/plantillas/` y se rehacen con cada construcción. El «todo en uno» de `dist/` sigue, pero pesa más que juntar sólo lo que se usa.
- Presupuesto por plantilla, en un teléfono sin caché y con el texto comprimido: 300 KB o menos, 20 archivos o menos, lista en 5 s o menos con 4G lenta y en 12 s o menos con 3G (procesador cuatro veces más lento). Hoy: por pasos 266 KB en 15 archivos, 2.8 s y 9.5 s; una página 194 KB en 11 archivos, 2.5 s y 7.5 s (mediana de tres corridas). `npm run verificar` revisa peso, archivos y que la versión junta funcione igual; los tiempos, que dependen del equipo, se miden en cada versión con `npm run presupuesto`.

**Las pruebas corren solas (A1-11, decisión 10).** `.github/workflows/verificar.yml` corre en GitHub, con cada subida, la verificación de la carpeta común y la de formularios con sus pruebas en navegador. `.githooks/pre-commit` corre lo mismo antes de cada commit (las pruebas en navegador, sólo si cambió algo de formularios); se activa una vez por copia con `npm run gancho` en la carpeta común, y `verificar` avisa si no está activo.

**Pruebas que protegen lo que dicen (A1-12).**
- Seis correcciones se podían deshacer sin que ninguna prueba lo notara. Ahora cada una tiene la suya: el servidor exige las condiciones de todos los ancestros aunque la cercana se cumpla (P38); la lista con búsqueda no repite un nombre del catálogo (P37); por pasos, el rechazo del servidor abre el paso con el error (P41); el visor encuentra pdf.js con el estándar en una carpeta de cualquier nombre (P96); la foto se recodifica aunque pese más (P127); un dato de la línea de datos no se parte (P134).
- `npm run mutaciones` rompe a propósito, en una copia, esas seis y otras diez correcciones de este bloque, una por una, y exige que su prueba falle. Se corre en cada versión. En su primera corrida encontró dos fallas de las pruebas nuevas: la de P37 agregaba el nombre repetido cuando la lista ya estaba armada, así que pasaba con o sin la corrección (ahora el repetido viene en el catálogo desde que carga); y la de P96, al fallar, dejaba abierto su servidor y el proceso de pruebas no terminaba nunca (ahora lo cierra siempre). Para que eso no vuelva a detener nada, las pruebas terminan aunque algo quede abierto (`--test-force-exit`) y las mutaciones cortan una prueba que pase de 5 minutos y lo dicen.
- La prueba de paginación tenía una condición que siempre pasaba (`|| true`); ahora revisa que la página 2 traiga otras filas, todas con el filtro. La de una página contaba filas; ahora revisa que viajen las que quedaron y no la que se quitó.
- Cuatro reglas no tenían ninguna comprobación y ahora la tienen: el asterisco y la leyenda de obligatorios (FRM-10; encontró que la revisión de la plantilla por pasos no decía qué significa el asterisco: ya lo dice), «Atrás» azul con flecha (FRM-35), ninguna dirección escrita en el código (FRM-59) y datos de ejemplo ficticios (FRM-76; los teléfonos del probador de la guía pasan a ceros).
- De 706 funciones del código, 71 no las recorría ninguna prueba (en 1.5.1, 84 de 593). Ahora también se prueban la lista con búsqueda y el interruptor al recuperar el borrador y el visor cuando pdf.js no carga.

**Herramientas.**
- **A3-01 · Derivados atrasados**: `verificar` reconstruía en silencio lo derivado y decía CORRECTO; un artefacto o un `pares.js` atrasados pasaban en verde. Ahora `construir.mjs --comprobar` no escribe nada: dice qué está atrasado (artefacto incluido) y falla. Se rehace con `node herramientas/construir.mjs --artefacto`. La verificación de la carpeta común también lo revisa, y `generar-reglas` cuida `guia-visual/pares.js`.
- **A3-02 · Artefacto igual en Windows y en Linux**: llevaba los saltos de línea de Windows de Leaflet y rutas con diagonal invertida, y Git lo marcaba cambiado al construir. Ya no.
- **A3-03 · Un archivo de más en un módulo**: una carpeta de `codigo/modulos` fuera del manifiesto o un archivo que el manifiesto no declara detienen la construcción.
- **A1-15 · Resumen de `verificar`**: dice cuántas pruebas corrieron, pasaron y fallaron.
- **A1-13 · Accesibilidad que fallaba de vez en cuando**: axe medía el aviso «Borrador guardado» a media transición. Ahora mide sin movimiento y con las animaciones terminadas, no tras una espera fija.
- **F2-14 · Servidores locales**: una dirección mal escrita tumbaba el de la guía y el de las pruebas; y el de las pruebas contestaba 200 antes de leer, así que una carpeta sin `index.html` lo tiraba. Ahora contestan 400 y 404.
- **F5-03 · Comprobar el formulario de un proyecto**: `node herramientas/comprobar-formulario.mjs mi-formulario.html` revisa consola, peticiones fallidas o a otros servidores, desplazamiento a cuatro anchos, axe en teléfono y escritorio, objetivos de 44 px, guiones o estilos escritos en el HTML, el resumen al enviar vacío, los catálogos que carga y `auditar-campos` (`docs/08`).
- **G2-01 · Fallas de las bibliotecas**: nada registraba lo que el estándar rodea de Leaflet, pdf.js y axe. Ahora `docs/07` tiene la tabla «Fallas conocidas y rodeos» (biblioteca, qué falla, dónde está el rodeo y cuándo se quita) y cada rodeo lleva en el código su clave `RODEO-01`…; `herramientas/rodeos.mjs` exige que coincidan (FRM-79).
- **A4-01 · Código muerto**: la clase `.acciones-fijas` (barra de acciones fija opcional, que nada usaba) y las medidas `--safe-izq` y `--safe-der` que sólo ella usaba; `.ficha[data-fuera]`; variables sin uso en `fecha` y `paginacion` y en los auditores de CSS. **Si tu proyecto usaba `.acciones-fijas`, ya no hace nada: quítala.**

**Código y muestras.**
- **A1-14 · Largo máximo y texto legible**: un texto sin formato más largo que su `maxlength` (escrito por la página o recuperado) sólo lo rechazaba el servidor, y un `<input data-legible>` sólo lo revisaba el navegador. Ahora los dos lo revisan igual.
- **F2-13 · Confirmación** (`modal`, FRM-36): la consola avisaba si `FormKit.confirma` no traía `si`, pero no si decía «Aceptar». Ahora avisa también con «Aceptar», «Confirmar», «Sí», «OK», «De acuerdo», «Continuar» o «Listo».
- **D3-01 · Catálogo de ejemplo** (`cascadas`, `combo`, FRM-76): nada avisaba si un formulario se publicaba con el catálogo ficticio. Ahora, si la página no dice ser de pruebas (franja `.entorno-pruebas` o `<html data-muestras>`), la consola lo avisa una vez. La lista de alcaldías de ejemplo también se declara ficticia.
- **D1-05 · Catálogo**: el LEEME prometía una prueba de filas completas y códigos postales de 5 dígitos que no existía. Ya existe.
- **B9-01 · Política de seguridad estricta** (FRM-70): la encuesta y la captura interna llevaban un `<script>` escrito en la página, que esa política bloquea. Su configuración pasa a `encuesta-config.js` y `captura-interna-config.js`; una prueba revisa que plantillas, ejemplos y guías no lleven guiones, estilos ni manejadores en el HTML.
- **A5-01 · Id repetido en la guía**: dos muestras usaban `n_correo2`, y el campo de la pregunta condicional quedaba sin nombre accesible. Una prueba revisa que ningún id se repita en la guía (axe no lo veía ahí: es uno de sus rodeos).
- **F5-01 · El árbol de la guía** agregaba el acuse sólo si el formulario era por pasos: uno de una página no confirmaba el envío. Ahora lo agrega siempre, salvo en una captura interna, y lo explica.
- **D1-F12 · «Empezar de nuevo»** abre la confirmación para descartar el borrador: pasa de botón secundario a botón de peligro con contorno, como todo botón que abre una acción destructiva.
- **Decisión 21 · El guinda** (FRM-39): ninguna hoja pinta de guinda un aviso, un error, el resumen, la franja o el recordatorio; una prueba lo revisa. No cambia ningún color.

**Documentos (D1-01, D1-04, D1-07, D1-08, C6-02, C6-04, F5-02, F5-04, F5-05).**
- `docs/07` y `docs/05` daban claves del mapa que el código no lee («proveedor, URL, atribución, clave»): son `teselas`, `atribucion`, `centro`, `zoom`, `gestos` y `aproximadaM`.
- Las decisiones D1 a D9 de `docs/09` quedan confirmadas por la Secretaría (decisión 16).
- Guía de estilo, guía visual, portada y hojas decían cosas distintas: el botón secundario va en Cabin 600 de 16 px, no en Roboto 500 de 14; una sola descripción de `--guinda-cl` y de `--gris`; el filete de la cabecera es dorado; los puntos de corte de 560 y 1024 px dicen lo que de verdad cambia; los iconos que pueden ir solos son los de FRM-72; `docs/08` ya no cita FRM-29 para el contraste.
- Muestras de la guía (C6-04): los títulos se pintan en Cabin aunque la etiqueta no sea un encabezado, el rótulo va en peso normal y las insignias de nivel dejan los colores de acción (guinda y azul) por grises.
- La ficha de la pregunta condicional decía que se anuncia al mostrarse; dice lo que pasa. `docs/03` atribuía al ejemplo de captura interna módulos que no carga. El manifiesto ya no hace depender la tabla de `repetibles` (sólo la de captura los necesita). `vendor.json` y el manifiesto citaban archivos con nombres viejos.
- README y skill: la copia parcial incluye `codigo/catalogos/` (sin él la lista con búsqueda queda vacía); hay que cambiar las rutas `../css/…` de la plantilla al copiarla; la configuración puede llamarse `configuracion.js`; la skill ya no dice «81 reglas», cita la CURP de ejemplo vigente y manda comprobar el formulario con `comprobar-formulario.mjs`.
- Lista de pendientes: el trato de tú o usted dice lo que hoy hace formularios; entran lo que quedó para después en 1.5.1 (reglas más simples, título del aviso de envío fallido, capturas de las piezas nuevas) y el origen de las tipografías.

**Para los proyectos.** En producción, juntar los archivos del estándar (`juntar.mjs`) y comprobar el formulario con `comprobar-formulario.mjs`; quitar `.acciones-fijas` si se usaba; cambiar «Empezar de nuevo» a `btn-peligro-contorno`; pasar a un archivo `.js` cualquier `<script>` con código escrito en la página.

**Pruebas**: 17 casos nuevos en `08-auditoria` y 4 en `06-servidor-y-herramientas` (220 en el paquete); 12 de ellos fallan con 1.6.2 y los otros 9 protegen correcciones y reglas que ya se cumplían (los comprueba `npm run mutaciones`). Más exigencias en `02`, `04`, `05` y `07`. 87 reglas.

## 1.6.2 · 2026-10-20

Quinto bloque de la auditoría del 19 oct 2026: uso y textos. Cada hallazgo lleva su clave del informe y una prueba en `08-auditoria` que falla con 1.6.1 y pasa ahora. Las decisiones de la Secretaría que aplica: «Atrás» regresa un paso (12), el consentimiento vuelve sin marcar (6c), nada en «nosotros» (13), guía en teléfono con índice fijo (14), barra fija en pantallas bajas (23), fecha igual en todo navegador (24), ubicación aproximada (25), muestras rotuladas (26) y ayudas de 14 px en el teléfono (27).

**Recorrido.**
- **C4-05 · «Atrás» del navegador** (`pasos`, FRM-02): sacaba del formulario y, al volver con «Adelante», se veía un estado mezclado. Ahora cada paso que se abre deja una entrada en el historial, con la misma dirección: «Atrás» regresa un paso y «Adelante» avanza con las reglas de «Continuar»; el «Atrás» del formulario hace lo mismo. Con el acuse a la vista, «Atrás» sale de la página. Si el navegador repone lo escrito al volver, las condiciones se ponen al día, y «Empezar de nuevo» vacía también lo que repuso (los interruptores vuelven a como venían).
- **C4-11 · Envío lento** (`pasos`, núcleo): «Atrás» seguía activo mientras se enviaba y el aviso de un envío fallido quedaba en un paso oculto. Ahora, mientras se envía, «Atrás» y la barra quedan con aria-disabled; si el aviso queda en un paso que no se ve, ese paso se abre (eventos `formkit:enviando` y `formkit:muestra`). Un segundo clic o Enter mientras se envía no repite el envío.
- **B4-04 · «Enviando…»** (núcleo, FRM-37): sólo cambiaba el texto de un botón apagado (~2.4:1). Ahora se anuncia y el botón ocupado se ve con todo su contraste.
- **C4-13 · Una página sin pantalla de límite** (plantilla, FRM-44): ahora la tiene, con «Volver al formulario».
- **C3-01 · Revisión** (`revision`, FRM-05): 17 «Editar» en el teléfono, bloques plegables abiertos y un resumen de una línea que no se entendía («Información · No»). Ahora cada bloque va abierto, con su título y un solo «Editar» que lleva a su primer campo; la bajada dice lo que se ve.
- **C2-01 · Compartir el acuse** (`acuse`, `copiar`, FRM-06 y FRM-41): compartía «Folio de mi solicitud» y la dirección del formulario, sin el folio. Ahora comparte el folio y la fecha (`data-compartir-texto` con `{folio}` y `{fecha}`); sin la hoja de compartir del equipo, copia lo mismo; sin folio, el botón no aparece.

**El borrador.**
- **C4-10 y C4-04 · Al recuperarlo** (núcleo, FRM-42): nada decía en qué paso quedó la persona ni qué no se guardó, y el foco caía en el cuerpo. Ahora un aviso a la vista recibe el foco y dice el paso («Sigues en el paso 2 de 4: «Lugar».»), lo que hay que volver a llenar (lo sensible, como el nombre y el correo) y dónde volver a agregar los archivos. «Empezar de nuevo» lleva el foco a un aviso que lo dice.
- **C4-12 · El consentimiento** (núcleo, FRM-42, decisión 6c): «Leí el aviso de privacidad» y «No soy un programa automático» volvían marcados. Ahora llevan `data-sin-borrador` y no se guardan; `auditar-campos` lo exige (regla D7).
- **C4-02 · Dos pestañas** (núcleo): la última reemplazaba el borrador de la otra sin aviso y, tras enviar en una, la otra lo volvía a crear. Ahora cada pestaña dice a la vista que la otra guardó; si la otra envía, ésta deja de guardar y avisa que enviarlo también desde ahí llegaría dos veces.
- **C2-11 · «Borrador guardado»**: aparecer movía el formulario (28 px en WebKit) y el clic al centro de «Continuar» se perdía. Ahora su renglón está reservado y sólo cambia la opacidad.

**Las sugerencias de uso frecuente** (`chips`, FRM-25).
- **C2-02 y B4-01**: al salir del campo, la fila de sugerencias crecía arriba del control y el toque siguiente caía en otro lugar (16 de 20 escenarios); con teclado, el foco se perdía al pasar por ellas o al elegir una. Ahora la fila no se rehace mientras la persona llena: la sugerencia nueva se guarda y aparece al empezar otro registro (el formulario se envió o se vació) o al volver a abrir la página; elegir una la marca en su lugar y el foco se queda en ella.

**Textos** (FRM-73, FRM-30).
- **C5-03 y C5-07 · «Nosotros» y género fijo**: «Recibimos», «no podemos», «Cuéntanos», «tomamos», «contactemos», «no pedimos», «incluida tú», «si estás seguro», «tomado de la CURP», «agregado». Ahora las acciones son de «la Secretaría» o se dicen de forma impersonal y los mensajes con dato variable no fijan el género («según la CURP»).
- **C5-05 y C5-06 · Una palabra para cada cosa**: «fuera del ámbito» pasa a «fuera de la Ciudad de México»; los archivos se «agregan» (no se «adjuntan»); «icono» sin tilde; «sólo» como adverbio. La guía de estilo (`docs/02`, sección 9) lleva la lista.
- **C5-04 · Textos escritos en el código**: «Elige una opción», «Por página», «Avance del formulario», «Copiar», «Documento» y «… por ciento» pasan a los mensajes (`cascadaElige`, `paginacionPorPagina`, `pasosBarra`, `copiarTexto`, `visorDocumento`, `progresoPorCiento`); la lista conserva el texto de la primera opción del HTML. Una prueba revisa que no quede ninguno.
- **C5-01 · Fechas a la vista**: la revisión, el anuncio de «Hoy», la ayuda de la plantilla y el mensaje de error decían AAAA-MM-DD. Ahora la persona ve día/mes/año; un campo de fecha acepta también «15/03/2026» y lo guarda como AAAA-MM-DD.
- **C5-02 · La ayuda «?» en la etiqueta**: el texto de la ayuda desplegable entraba en el error y en el resumen. Ya no.
- **C5-08 · Formatos que no orientaban**: un correo con un espacio se guardaba sin él; «ana@b..com», «ana..x@dominio.mx» y «a,b@dominio.mx» pasaban; «+52 1 55…» se rechazaba; «23/07/85» recibía un mensaje genérico. Ahora el espacio se pide quitar, lo demás se rechaza con un mensaje que dice qué revisar, el 1 de los celulares (y el 044, 045 o 01 de antes) se quita, y el año de dos cifras se pide completo. «1,234.50» ya pedía escribirse sin comas desde 1.5.2.
- **F2-11 · Apóstrofo tipográfico**: «D’Angelo», del teclado del iPhone, se rechazaba. Ahora se acepta y se guarda con apóstrofe simple.
- **C5-09 · Contador**: decía «40 / 600» y el error «van 35» con espacios repetidos. Ahora cuentan lo mismo.

**Módulos.**
- **F2-10 · Tabla**: ponía «Álvarez» y «Ñúñez» al final y ordenaba las fechas día/mes/año por día; tras cambiar de página, el encabezado decía un orden que las filas no tenían. Ahora ordena como en español, las fechas como fechas, y las filas nuevas toman el orden elegido.
- **A6-01 · Foco sobre la cabecera guinda** (`tabla`): el anillo azul daba 1.57:1. Ahí va en blanco (par N25, 7.65:1).
- **C6-01 · Lo elegido en azul** (`paginacion`, `pestanas`, guía): la página actual, la pestaña abierta y lo elegido en la guía iban en guinda, que es de la acción principal.
- **C2-06 · Pestañas que no caben**: si la lista se desliza, el borde del lado que tiene más se desvanece, y la pestaña elegida se ve completa. Las pestañas ya no anuncian nada al cargar la página (`FormKit.pestanas.elige` abre una sin anuncio).
- **G2-02, B1-03, B6-03 y B6-04 · Mapa** (FRM-49, FRM-62): «Zoom in» y «Zoom out» en inglés y de 30 px; una ubicación de 3 000 m sin decir que es aproximada; sin Leaflet, «L is not defined» en la consola y el punto del borrador perdido. Ahora «Acercar» y «Alejar» miden 44 px; una ubicación con más de 100 m de imprecisión se dice aproximada (`FORMKIT_CONFIG.mapa.aproximadaM`); el complemento de gestos ya no lleva `<script>`: su dirección va en `FORMKIT_CONFIG.mapa.gestos` y el módulo lo carga sólo si Leaflet cargó; sin Leaflet, el punto del borrador se conserva.
- **B4-06 · Visor**: la zona de hojas, enfocable, no tenía rol; ahora es una región con nombre. «Abrir en otra pestaña» ya no lleva `href="#"` antes de abrir un documento.
- **B8-02 · Fecha del acuse**: ya se armaba igual en todo navegador desde 1.6.1 («… a las 10:00»); queda dicho aquí.
- **E1-08 · Firma de WebP** (`archivos`): sólo se revisaba «RIFF» (un AVI con extensión .webp pasaba). Ahora también «WEBP».
- **Filas iniciales** (`repetibles`): las que exige el mínimo ya no se anuncian al cargar la página.

**Pantalla** (decisiones 23 y 27).
- **B4-03 · Barra fija**: en pantallas bajas tapaba más de la mitad y el margen de desplazamiento era menor que ella. Ahora el módulo de pasos mide la barra y el margen es su alto real; con menos de 500 px de alto la barra deja de ser fija.
- **Ayudas y contador a 14 px en el teléfono** (13 y 12 px desde tableta).

**Plantillas y ejemplos.**
- **C2-07 · Salidas sin destino**: «Volver al inicio» daba 404 y las migas llevaban a «#». Ahora llevan al sitio de la Secretaría (se cambia por el del proyecto).
- **C2-08 · Código postal**: iba después de alcaldía y colonia aunque su ayuda decía «Si lo escribes primero». Ahora va primero, en la plantilla y en el bloque de domicilio de la guía.
- **C2-03 y C2-10 · Captura interna**: tras guardar, el folio sólo se anunciaba y el registro no aparecía en la consulta; «Ver» y «Editar» no hacían nada. Ahora el folio queda a la vista, el registro aparece, «Ver» lo abre y «Editar» lo lleva a la captura. De paso, el buscador volvía a pintar las filas al salir de él y el clic en «Ver» se perdía (la misma falla que C2-02).
- **C6-03 · Ejemplos que contradecían las reglas**: folios y fechas sin `.mono`, estado en texto plano, «Ver» con lupa sola, asteriscos sin leyenda, «(opcional)» escrito. Corregido en la captura interna, la encuesta, las plantillas y la tabla de la guía.
- **C2-05 · Encuesta**: la barra de avance contaba la pregunta opcional. Ahora cuenta sólo las obligatorias.

**Guía visual** (decisiones 14 y 26).
- **C3-02**: en el teléfono el índice queda fijo arriba, con su letrero, y cada ficha con muestra lleva «Copiar HTML» también junto a su título.
- **C2-12**: ya no anuncia «Vista a 390 píxeles» al cargar.
- **C4-06**: recuerda el árbol de decisión, el ancho y la pestaña de los ejemplos al recargar, y el índice del teléfono cambia la dirección (#…).
- **C2-09**: «Tabla» y «Paginación» quedan en «Consulta de registros» y la ayuda desplegable con las preguntas; la ficha del select se llama «Selector de una lista corta…».
- **C2-04 y B1-05 (portada)**: el camino «Un formulario con un punto en el mapa» lleva a la ficha del mapa, y las muestras de la portada dicen que no hacen nada al tocarlas.
- **B1-04 · La guía en un solo archivo**: no encontraba pdf.js ni sus documentos de muestra. Ahora los documentos van dentro y la guía dice dónde está pdf.js (`guia-config.js`).
- El enlace «← Guía de los estándares del SIA» mide 44 px con el dedo.

**Quedan para otros bloques**: las muestras y tablas de la guía de geovisores (B1-05, B4-05 y «Fuentes» de B1-03) van con geovisores 0.1.3 (bloque 7); C6-02 y C6-04 (contradicciones de estilo entre documentos y muestras) van con los documentos (bloque 6). C3-03 (plantillas más cortas) espera una decisión y quedó en pendientes.

**Mensajes nuevos** (233 en total): `fmtCorreoUsuario`, `fmtCorreoEspacios`, `borradorRecuperadoPaso`, `borradorRecuperadoFalta`, `borradorArchivosFalta`, `borradorDescartado`, `borradorOtraPestana`, `borradorEnviadoOtraPestana`, `acuseCompartir`, `cascadaElige`, `copiarTexto`, `paginacionPorPagina`, `pasosBarra`, `progresoPorCiento`, `visorDocumento`, `mapaAcercar`, `mapaAlejar` y `mapaAproximada`. Cambian `fmtFecha`, `fmtCorreoDominio`, `envioLimite`, `enlaceMapaSin`, `enlaceMapaCentro`, `mapaFuera`, `czCpColonia`, `curpDerivado`, `cascadaCpTomado`, `cascadaTomadaCp`, `repetibleAgregado`, `chipsAgregado`, `fechaEdadCalculada`, `compartirFallo`, `obligatorioArchivos`, `archRechazoDuplicado`, `archLleno` y `archLlenoUno`.

**Reglas**: FRM-02, 04, 05, 06, 10, 15, 24, 25, 30, 34, 37, 41, 42, 44, 45, 47, 49, 62 y 73 dicen lo nuevo. `auditar-campos` agrega D7.

**Pruebas**: veinte casos nuevos en `08-auditoria` (63 en total). La prueba de anchos ya no exime enlaces ni pestañas (sólo los enlaces dentro de texto corrido).

**Qué puede cambiar un proyecto**:
- quitar el `<script>` del complemento de gestos y declarar su dirección en `FORMKIT_CONFIG.mapa.gestos`;
- poner `data-sin-borrador` en su casilla de consentimiento y en «No soy un programa automático»;
- en su acuse, `data-compartir-texto` con `{folio}` y `{fecha}`; en su plantilla de una página, la pantalla `[data-limite]`;
- cambiar sus textos en «nosotros» y sus «Volver al inicio» con `./` o `#`;
- quitar los rodeos propios para «Atrás» del navegador, el contador o el orden de la tabla.

## 1.6.1 · 2026-10-20

Cuarto bloque de la auditoría del 19 oct 2026: robustez de carga y envío. Cada hallazgo lleva su clave del informe y una prueba en `08-auditoria` que falla con 1.6.0 y pasa ahora.

**Si algo no carga, la persona lo sabe.**
- **B5-04 · Un archivo del estándar que no carga** (FRM-71, decisión de la Secretaría): por pasos, la pantalla quedaba vacía; en una página, «Enviar» mandaba el formulario a medias y se perdía lo capturado. Ahora:
  - las dos plantillas llevan escrito el aviso «La página no terminó de cargar. Recárgala…» (`[data-carga-pendiente]`), que el núcleo oculta al arrancar (por pasos, el módulo de pasos al mostrar el primero);
  - en una página, el botón de enviar es `type="button"` con `data-accion="enviar"`: sin el núcleo no envía nada.
- **B5-03 · Un módulo que falla** (núcleo): detenía a todos los demás. Ahora cada módulo arranca por su cuenta y la consola dice cuál falló.
- **B5-02 · Lista cerrada sin catálogo** (`combo`, FRM-19, decisión de la Secretaría): no había forma de elegir nada. Ahora acepta lo escrito, lo dice con un aviso a la vista y el envío lo señala en `meta.sin_catalogo`; el servidor lo acepta con una señal para revisarlo.
- **B5-10 · Sin el módulo de acuse**: tras un envío aceptado no aparecía nada y el borrador se borraba. Ahora se dice «Tu envío se recibió con el folio…».

**El envío.**
- **B5-07 · Archivos con el envío por omisión** (núcleo, FRM-44, decisión de la Secretaría): iban en JSON y llegaban vacíos. Ahora, con archivos, el envío es `multipart/form-data`: la parte `payload` lleva el JSON (cada archivo con su número de `parte`) y cada archivo va en una parte `archivo`, en orden.
- **B5-08 · Rechazo del servidor**: un error sin campo conocido se perdía, y un nombre de campo con comillas detenía todo sin avisar. Ahora los errores de un campo van junto a él y los demás, con sus palabras, en el aviso de envío.
- **B5-12 · Piezas del formulario**:
  - un aviso de envío sin `.aviso-texto` detenía el envío fallido sin avisar: ahora el núcleo lo crea;
  - sin `[data-borrador-confirma]`, «Empezar de nuevo» borraba sin preguntar: ahora pregunta con el módulo `modal`, o no borra y la consola lo dice (FRM-38);
  - `docs/06` describe `[data-borrador-fecha]`, `[data-guardado]`, `[data-carga-pendiente]` y `[data-recordatorio-texto]`.
- **B5-13 · Plazo**: un `enviar` propio que no atiende la señal dejaba el botón en «Enviando…» para siempre. Ahora el plazo vale de todos modos y corre desde que se envía, no mientras se preparan las fotos.
- **B5-06 · Ejemplo de la documentación**: el `enviar` de ejemplo mostraba un acuse vacío ante un rechazo. Ahora revisa `r.ok`, rechaza con `{errores}` y devuelve `{folio, fecha}`.
- **E3-04 · Varias fotos juntas** (`archivos`): una se rechazaba por «se superan los 25 MB» porque contaba el peso original de las que se procesaban; y si una fallaba al enviar, se enviaba sin ella. Ahora el total cuenta lo ya optimizado, y si una foto termina con error al enviar, el envío se detiene y lo dice junto al campo.

**Fechas y datos raros.**
- **B5-09 · Fechas del servidor** (`resultado`): una fecha sin hora salía un día antes y una que no era fecha dejaba la pantalla sin resultado. Ahora la primera es ese día y la segunda usa la hora de llegada (la consola lo dice).
- **B5-14 · Almacén lleno o bloqueado**: el borrador no se guardaba y nada lo decía. Ahora el renglón del borrador dice que este equipo no permite guardarlo.
- **E3-07 · Borrador alterado**: un paso fuera de rango dejaba la pantalla vacía, unas opciones que no eran lista detenían el formulario y un historial de sugerencias raro impedía arrancar. Ahora se ignora lo que no tiene forma, y un borrador con fecha en el futuro se borra.
- **E3-08 · «Hoy» después de medianoche**: con la página abierta desde antes, el día nuevo contaba como fecha futura. Ahora «Hoy» y «no futura» se calculan al momento (FRM-20).
- **E3-09 · Caracteres invisibles**: el texto admitía caracteres de control, un correo con un espacio de ancho cero pasaba y un teléfono con dígitos de ancho completo se borraba. Ahora se quitan los invisibles y esos dígitos cuentan (FRM-30).
- **E3-10 · Años sin rango**: «0100» y «9999» se aceptaban. Ahora el año va de 1900 a 2100 cuando ningún otro límite lo dice; en día/mes/año, «01/01/0100» se leía como el año «100» y pasaba.
- **E3-12 · Claves desconocidas** (servidor): 100 000 claves daban 100 000 errores. Ahora van los primeros 20 y un resumen (FRM-33).

**Archivos** (FRM-52).
- **E3-11**: doce archivos con máximo de tres daban nueve avisos a la vez; ahora es uno. Una imagen rechazada ya se puede volver a elegir sin que diga «ya adjuntaste ese mismo archivo».
- **E3-13**: 8 MB y un byte decía «pesa 8.0 MB y el máximo es 8 MB»; ahora dice «más de 8 MB».
- **F2-03**: la revisión listaba archivos rechazados que no se envían; ahora sólo lo que viaja.
- **F2-06**: si el proveedor del borrador no podía devolver los archivos, nadie se enteraba; ahora se dice.
- **F2-07**: el foco se perdía cuando terminaba de procesarse otro archivo; ahora se queda donde estaba.
- **F2-12**: un archivo quitado a medio proceso deja de ocupar memoria; soltar texto en un campo ya funciona (sólo se detiene soltar archivos fuera de la zona); sin https, la consola dice que no hay huella ni detección de duplicados.

**Módulos.**
- **F2-09 · Filas agregadas** (`repetibles`, FRM-71): los módulos no preparaban sus campos: la CURP no pasaba a mayúsculas y la ayuda «?» no abría. Ahora cada fila nueva lanza `formkit:fila` y los módulos (`identificadores`, `tooltip`, `combo`) la preparan; un módulo se activa también si su selector sólo está en la plantilla de la fila. En la guía, la muestra de grupos repetibles lleva una CURP con su ayuda.
- **F2-04 · Coordenadas sin signo menos** (`enlace-mapa`): el campo se corregía pero el mapa seguía «fuera de la Ciudad». Ahora el mapa recibe lo corregido.
- **F2-05 · Enter sobre «+» o «−»** (`mapa`): además de acercar, ponía el punto. Ahora sólo acerca o aleja.
- **B5-11 · Imagen que no carga** (`visor`): quedaba rota o en blanco, sin aviso. Ahora se dice como con un PDF.
- **F2-12, lo demás**:
  - `visor`: abrir varios PDF ya no deja vivos sus hilos de pdf.js;
  - `mapa`: si no se obtiene la ubicación, el aviso va en su propio renglón y el punto ya elegido se queda;
  - `combo`: funciona en una fila cuyo nombre lleva puntos (`personas.0.alcaldia`), y su mensaje usa la etiqueta sin la palabra «obligatorio», aunque la configuración la cambie;
  - `tabla`: dice «No hay resultados» también cuando un filtro oculta todas las filas;
  - `progreso`: sin valor, el lector oye «Cargando…» y no el porcentaje anterior;
  - `descarga`: «(se abre en otra pestaña)» se dice una vez aunque haya dos formularios.

**Código.** Los caracteres invisibles y los que invierten el texto ya no van escritos tal cual en el código (`validaciones.config.js`, `validar.mjs`, `archivos.js`): van como `\u200B`, que se ve al leer. Una prueba lo revisa.

**Guía visual**: la muestra de avisos lleva el de «La página no terminó de cargar»; la de lista con búsqueda, cómo queda si la lista no cargó; la de grupos repetibles, una CURP con ayuda «?» en cada fila.

**Mensajes nuevos** (215 en total): `envioRecibidoFolio`, `borradorSinAlmacen`, `borradorDescartarTitulo`, `borradorDescartarTexto`, `borradorDescartarSi`, `archMasDe`, `archFalloAlEnviar`, `archProveedorFallo`, `comboSinLista`, `fmtFechaAnio` y `fechaHora`. Cambia `fmtFechaDmaAnio` («entre 1900 y 2100»).

**Reglas**: FRM-19, 20, 24, 30, 33, 38, 42, 44, 49, 52, 71 y 82 dicen lo nuevo.

**Pruebas**: dieciocho casos nuevos en `08-auditoria` (43 en total) y la página de prueba `pruebas/paginas/envio.html`.

**Qué puede cambiar un proyecto**:
- agregar a su HTML el aviso `[data-carga-pendiente]` y, en una página, cambiar su botón de enviar a `type="button"`;
- si usa el envío por omisión con archivos, recibir `multipart/form-data` en su servidor;
- si su `enviar` propio rechaza, hacerlo con `{errores}`, como el ejemplo de `docs/06`;
- leer `meta.sin_catalogo` y las señales del servidor;
- quitar los rodeos propios para filas agregadas, coordenadas sin signo o el plazo del envío.

## 1.6.0 · 2026-10-20

Tercer bloque de la auditoría del 19 oct 2026: el servidor valida igual que la pantalla (FRM-33). Es versión menor porque el esquema lleva datos nuevos y `validaPayload` devuelve dos cosas más (`claves` y `archivos`). Cada hallazgo lleva su clave del informe y una prueba en `08-auditoria`.

**Lo que el servidor aceptaba y la pantalla no.**
- **A1-02 · Catálogo de la cascada**: con el catálogo como arreglo no se revisaba nada («Alcaldía Inventada» pasaba). Con dos catálogos se tomaba el primero y se rechazaban alcaldía y colonia válidas. Ahora cada select de la cascada se contrasta con el catálogo que nombra su `data-catalogo`, sea arreglo o `{filas}`, y la colonia con la alcaldía elegida. Si el servidor no recibe el catálogo, ya no acepta ni rechaza en silencio: deja una señal. La lista cerrada (combo) sin catálogo, igual.
- **A1-04 · Mínimo y máximo de opciones**: el servidor no los leía (4 intereses con máximo 3 pasaban). Ahora sí.
- **A1-05 · Periodo**: el `data-rango` que el módulo `fecha` declara al correr ya está en el esquema, y el servidor rechaza un «Hasta» anterior a «Desde».
- **A1-06 · Límites de archivos**:
  - el servidor usaba el máximo de la configuración base y no el del campo, ni su `data-total-mb`;
  - con una configuración parcial, `validaPayload` lanzaba un error.
  
  Ahora el servidor lee `data-max`, `data-mb` y `data-total-mb` del campo, y `validaPayload(…, { config: FORMKIT_CONFIG })` fusiona lo que cambia. La plantilla por pasos lleva su máximo de tres fotos en el HTML (`data-max="3"`), donde el servidor lo ve, en lugar de su configuración.
- **A1-08 · Fecha de nacimiento y edad que salen de la CURP**: el servidor aceptaba otras. Ahora la fecha declara `curp-fecha` y la edad la cruzada nueva `edad-calculada`, en la plantilla de una página y en los bloques de la guía.
- **A1-09 · Cruzadas en filas repetibles**: el servidor se las saltaba. Ahora la cruzada del patrón (`personas.#.nac`) se aplica a cada fila.
- **A1-16 · Datos de captura de una foto**: si el campo no pide `conservarExif`, la fecha y la ubicación de captura que lleguen se descartan con una señal. `validaPayload` devuelve en `archivos` las copias limpias.
- **E1-06 · Nombres de archivo**: con caracteres invisibles o que invierten el texto («recibo[U+202E]fdp.png» se lee «recibognp.pdf»), o muy largos, pasaban en los dos lados. Ahora el navegador los quita y el servidor los rechaza.

**Lo que el servidor rechazaba y la pantalla no.**
- **A1-03 · Advertencias**: una cruzada que en pantalla sólo advierte (`curp-sexo`, `curp-entidad`, `cp-colonia`) se rechazaba siempre en el servidor. Una persona trans podía llenar todo y no enviarlo nunca. Ahora el esquema toma el nivel de la configuración, como el navegador: es advertencia y deja una señal.
- **A1-07 · Extensiones y nombres largos**: el servidor no leía `data-extensiones="PDF, JPG"` con espacios ni mayúsculas. Además, un nombre de más de 120 caracteres perdía su «.pdf» al recortarse. Ahora las extensiones se leen como en el navegador y el nombre se recorta conservando la extensión.
- **B5-01 · Cascada sin catálogo**: si la lista de colonias no cargaba, el paso se bloqueaba y el servidor rechazaba la captura manual. Ahora:
  - la parte de lista va en `[data-cascada-lista]` y, sin catálogo, se oculta entera (ninguna condición la vuelve a mostrar);
  - la captura manual pide alcaldía y colonia, y el código postal se queda;
  - el esquema marca qué campos son de cada parte, y si llega la manual, el servidor exige ésa (decisión de la Secretaría).
  
  Va así en la plantilla por pasos y en los bloques de la guía.

**Datos más limpios.**
- **A1-10 · Lista cerrada** (`combo`): guardaba lo escrito («coyoacan»), que parte los conteos. Ahora, al salir del campo, queda el nombre como está en el catálogo, en pantalla y en el servidor. Si el catálogo trae una clave propia (`{nombre, valor}`), viaja en `payload.claves[campo]` y el servidor la devuelve en `claves` (decisión de la Secretaría).
- **B5-03 · Una fila rara del catálogo** (`cascadas`): un CP numérico o una fila vacía dejaban la página en blanco. Ahora la fila se omite con un aviso en la consola.

**Mensajes nuevos** (204 en total): `czEdadCalculada`.

**Reglas**: FRM-19, 21, 33, 47 y 54 dicen lo nuevo.

**Pruebas**: ocho casos nuevos en `08-auditoria` (25 en total, 161 en el paquete).

**Qué puede cambiar un proyecto**:
- pasar a `validaPayload` su configuración (`{ config: FORMKIT_CONFIG }`) y sus catálogos;
- llevar al HTML los límites de sus campos de archivos;
- envolver la parte de lista de su cascada en `[data-cascada-lista]`, poner `data-requerido` a su captura manual y dejar el código postal fuera de las dos;
- leer `claves` si su catálogo trae valores.

## 1.5.3 · 2026-10-20

Segundo bloque de la auditoría del 19 oct 2026: datos personales en el dispositivo y el paquete. Cada hallazgo lleva su clave del informe y una prueba en `08-auditoria` que falla con 1.5.2 y pasa ahora.

**Lo que se queda en el equipo.**
- **E1-01 · Plantilla de una página** (FRM-43, FRM-55): el borrador guardaba la fecha de nacimiento que sale de la CURP y el nombre y la edad de los acompañantes (posibles menores), y se restauraba solo, sin preguntar. En un equipo compartido, la siguiente persona los veía. Ahora:
  - lo que se calcula de un dato sensible (`data-deriva`) es sensible: la fecha que sale de la CURP y la edad que sale de esa fecha no van al borrador;
  - los acompañantes llevan `data-sensible` y `data-finalidad`;
  - la plantilla tiene franja de borrador: se ofrece, no se restaura sola;
  - el bloque de identificación de la guía (`b_nacimiento`) también va marcado.
  
  `inventario()` marca como sensible todo lo que no va al borrador y lista los campos de los grupos repetibles con su patrón, aunque no haya filas.
- **E1-02 · Contraseñas** (núcleo, FRM-43): una contraseña sin `data-sensible` se guardaba en claro. Ahora nunca entran al borrador las contraseñas ni los códigos (`type="password"`, formato `contrasena`, `autocomplete` `*-password`, `one-time-code`, `cc-*`), aunque el campo no lo declare.
- **E1-05 · Equipos compartidos** (núcleo, FRM-42): al abrir cualquier formulario del estándar se borran los borradores vencidos de todo el sitio, no sólo el suyo, y los que tienen fecha futura. La franja ofrece «No guardar en este equipo» (`[data-borrador="no-guardar"]`): borra el borrador y no guarda nada mientras la pestaña siga abierta (decisión de la Secretaría). El aviso de privacidad de las plantillas dice qué no guarda el borrador y cuándo se borra.
- **Auditoría de campos** (`auditar-campos`, D3, FRM-55): un dato de identidad o contacto sin `data-finalidad` ya falla, aunque no la declare (salvo un comentario «no personal: motivo»), y una contraseña sin `data-sensible`, también. Se marcaron los campos de la guía y de la plantilla que no la tenían (confirmación de correo, CURP y RFC de muestra, personas de muestra). Se anotaron como no personales la dirección y el código postal del predio y el probador de formatos.

**Fotos y archivos.**
- **E1-03 y E1-04 · Proveedor del borrador** (`archivos`, FRM-43): recibía un PNG o un WebP con su ubicación, y una foto vertical volvía girada al recuperar el borrador. Ahora recibe lo mismo que se envía: la foto ya limpia y derecha (decisión de la Secretaría). Al quitar los metadatos de un JPG también se quita lo que venga pegado después del fin de la imagen.
- **E3-05 · Foto recodificada** (`archivos`, FRM-53): viajaba como JPEG con nombre «.png». Ahora viaja como `.jpg`. Un campo que admite png o webp admite también ese JPG, en el navegador y en el servidor.

**El paquete.**
- **F4-01 y F4-02 · ZIP** (`construir.mjs`): `npm run zip` no funcionaba en Windows (usaba `zip`), borraba antes el ZIP anterior y metía todo lo que hubiera en la carpeta, aunque Git lo ignorara (llaves, notas locales, respaldos). Ahora se arma con Git (`git archive`) desde el último commit. Sólo lleva lo guardado, y dos construcciones del mismo commit dan el mismo ZIP (decisión de la Secretaría).
- **F4-04 · Huellas del paquete**: el ZIP lleva dentro `HUELLAS.sha256`, una por archivo, y junto a él su `.sha256`.
- **F4-03 · Que no se publique una llave**: el `.gitignore` cubre archivos de entorno, llaves, respaldos y el ZIP. La verificación de la raíz tiene una comprobación nueva, `herramientas/secretos.mjs`. Revisa lo guardado y lo que entraría con `git add`, por nombre y por contenido (llaves privadas, fichas de acceso de servicios comunes, contraseñas escritas).

**Datos de prueba.** La CURP de ejemplo tenía forma válida y correspondía a un nombre muy común; podía ser de una persona real. Ahora es la de «Fulano Prueba Ejemplo» (`PUEF900515HDFRJL04`), con dígito verificador válido (decisión de la Secretaría). Cambió en la guía, el probador y las pruebas.

**Mensajes nuevos** (203 en total): `borradorNoGuardar`.

**Reglas**: FRM-42, 43, 53 y 55 dicen lo nuevo.

**Pruebas**: cinco casos nuevos en `08-auditoria` (17 en total, 153 en el paquete). Corridos sobre la versión anterior, fallan los cinco. La prueba P148 de `07` espera ahora que el proveedor reciba y devuelva la foto como JPG.

**Qué puede cambiar un proyecto**:
- si copió la plantilla de una página, agrega la franja del borrador y marca a sus acompañantes;
- si tiene campos de identidad sin `data-finalidad`, `auditar-campos` se los señala;
- si usaba la CURP de ejemplo anterior en sus pruebas, cámbiala por la nueva;
- si armaba el ZIP a mano, usa `npm run zip`.

## 1.5.2 · 2026-10-20

Primer bloque de la auditoría profesional del 19 oct 2026 (informe fuera del repositorio): lo que perdía o falseaba datos. Cada hallazgo lleva su clave del informe y una prueba en `08-auditoria` que falla con 1.5.1 y pasa ahora.

**Datos que se perdían.**
- **E3-01 · Grupos repetibles** (`repetibles`, FRM-22): la fila nueva tomaba el número de la cantidad de filas. Si la persona quitaba una de en medio y agregaba otra, dos filas quedaban con el mismo nombre y el mismo id, una no se enviaba ni se validaba, y aun así salía el acuse. Ahora el número de una fila no se reutiliza. El borrador guarda qué filas había y, al recuperarlo, las rehace antes de reponer los valores.
- **F2-08 · Repetibles en el borrador** (`repetibles`): ahora vuelven también los Sí/No y las casillas de cada fila. El módulo se suscribe con `ctx.alBorrador({ estado, prepara })` (dos acciones nuevas del núcleo) y deja de pisar el gancho `estadoBorrador`; antes, con `pasos` cargado primero, el borrador perdía el paso. El `#` de la plantilla de filas ya no rompe referencias como `href="#i-ayuda"`.
- **E3-02 · Borrador con más filas que el máximo** (`repetibles`): si un proyecto bajaba `data-max`, el borrador anterior congelaba la página en cada visita. Ahora se rehacen sólo las filas que caben.
- **C4-01 · Franja del borrador** (núcleo, FRM-42): si la persona escribía antes de elegir «Recuperar» o «Empezar de nuevo», el borrador guardado se reemplazaba. Ahora, mientras la franja espera, no se guarda nada (decisión de la Secretaría).
- **C4-07 · El acuse sobrevive a una recarga** (`acuse`, FRM-06): al recargar, la persona perdía su folio. Ahora el folio y la fecha (no sus datos) se guardan en el dispositivo y se vuelven a mostrar durante `acuse.horasVisible` (24 horas; configuración nueva). El botón nuevo `[data-acuse-nuevo]` («Llenar otra solicitud», «Hacer otro registro») lo olvida y abre el formulario vacío. Va en las dos plantillas (decisión de la Secretaría).
- **C4-08 · Captura en serie** (núcleo, FRM-44): en un formulario que sigue en pantalla después de enviar, el segundo registro llevaba la misma clave de idempotencia y ya no guardaba borrador. Ahora, tras un envío logrado, la clave se renueva y el siguiente gesto de la persona empieza otro registro.
- **F2-02 · Punto del mapa** (`mapa`, FRM-05 y FRM-49): «Revisa antes de enviar» mostraba un punto sin confirmar que no se enviaba, y al recuperar el borrador el punto confirmado se perdía. Ahora la revisión dice «sin confirmar: no se envía» y el borrador recupera el punto confirmado. Sin Leaflet, recuperar el borrador ya no falla.

**Datos falsos.**
- **F2-01 · «1,500»** (formato `numero`, FRM-30): se guardaba como 1.5, en pantalla y en el servidor. Ahora una coma que agrupa miles pide «Escribe el número sin comas, por ejemplo 1500»; «12,5» se sigue leyendo como 12.5 (decisión de la Secretaría).
- **A1-01 · Edad con fecha día/mes/año** (cruzadas `edad` y `rango-fechas`, FRM-20): con el bloque «Fecha de nacimiento» de la guía, la edad mínima no se aplicaba nunca y un periodo día/mes/año se comparaba como texto. Ahora las dos cruzadas leen la fecha en cualquiera de los dos formatos, en el navegador y en el servidor.
- **E3-06 · Fecha AAAA-MM-DD en una fecha día/mes/año** (`fecha`): pegada o del autocompletado se leía como «19/08/5072», y «Hoy» escribía «20/02/6101». Ahora se pasa a día/mes/año.

**Pantalla y envío.**
- **B1-01 · Campo condicional dentro de un renglón** (`nucleo.css`, FRM-07, decisión C9): `.fila > .campo` le ganaba a `[hidden]`. La colonia oculta seguía a la vista y lo que se elegía ahí no se enviaba. Ahora lleva `:not([hidden])`.
- **B5-05 · Envío recibido** (núcleo, FRM-44): un 2xx sin JSON (204, «OK»), una respuesta `null` o un `alEnviar` que fallaba decían «No se pudo enviar», y el borrador ya se había borrado. Ahora un 2xx es un envío recibido. Si lo que la página hace después falla, se ve «Tu envío se recibió. No lo envíes de nuevo.». El borrador se borra después de mostrar el acuse.
- **E3-03 · Textos enormes** (`fecha-dma`, `enlace-mapa`, servidor; FRM-30 y FRM-33): una fecha con muchos espacios tardaba con el cuadrado del largo (100 000 espacios: hasta 15 s en el servidor). Ahora una fecha de más de 20 caracteres no se prueba, los separadores no se traslapan, el par de coordenadas no pasa de 80 caracteres y el servidor revisa `maxlength` antes de normalizar. 1 MB tarda menos de 100 ms.
- **De paso, en el acuse** (`acuse`): sin folio, el acuse lo dice con palabras («No llegó el folio…»); sin fecha válida, usa la hora en que llegó (B5-09). Mientras se ve el acuse o el límite, no se ven la barra de pasos, la franja del borrador ni el aviso de guardado (C4-03, C4-09). Al volver de la pantalla de límite, el foco va al título del paso abierto, no al del paso 1 (C4-04).

**Mensajes nuevos** (202 en total): `fmtNumeroMiles`, `envioRecibido`, `acuseSinFolio`, `mapaSinConfirmar`.

**Reglas**: FRM-05, 06, 07, 20, 22, 30, 33, 42, 44 y 49 dicen lo nuevo.

**Guía**: la muestra «Superficie» dice cómo escribir decimales; las fichas de `repetibles` y `acuse` describen el comportamiento nuevo; el acuse se ve en las plantillas.

**Pruebas**: archivo nuevo `08-auditoria` con 12 pruebas (148 en total) sobre una página nueva (`pruebas/paginas/auditoria.html`). Corridas sobre 1.5.1, fallan las 12; la de textos enormes tardó 494 s.

**Qué puede quitar un proyecto**: cualquier rodeo propio para los repetibles, para «1,500», para la edad con fecha día/mes/año o para un `alEnviar` que leía `null`. Las plantillas copiadas necesitan el botón `[data-acuse-nuevo]` en su acuse.

## 1.5.1 · 2026-10-18

Auditoría completa del estándar, sin hallazgos nuevos de un proyecto. Busca dos cosas: que el estándar sea general para cualquier formulario sin importar su tema, y que código, reglas y documentación digan lo mismo.

**Que sea general.** Se quitaron de las muestras de la guía, de los ejemplos de contrato y de la documentación los textos de un solo tema que venían del proyecto de acreditaciones:
- cursos de poda y dictamen;
- medidas de árboles;
- un catálogo de especies de árboles, que pasa a ser de ocupaciones;
- examen, dictamen y «bandeja».

El mensaje de edad mínima ya no impone que llene el formulario la madre, el padre o el tutor; el formulario que tenga esa ruta lo dice en sus mensajes. Los comentarios del código ya no citan números de hallazgos de un proyecto.

**Privacidad.** El proveedor del borrador (1.5.0) recibía la foto original, con su ubicación, aunque el formulario no pidiera `conservarExif`. Ahora recibe el archivo como lo eligió la persona: un JPG, sin metadatos. Prueba nueva en `07`.

**Textos configurables.** Cuarenta y cuatro textos seguían escritos en el código de los módulos, así que un formulario que habla de usted no podía cambiarlos. Pasan a `mensajes` (198 en total). Son de los módulos `archivos`, `copiar`, `descarga`, `enlace-mapa`, `fecha`, `identificadores`, `cascadas`, `chips`, `mapa`, `progreso`, `repetibles`, `pestanas` y `paginacion`, y la frase de borrador recuperado. El servidor usa los mismos mensajes de longitud mínima y de coordenadas fuera de rango. Se retiran tres textos sin uso: `mapaSinPunto`, `sesionExpira` (no hay pieza de sesión, así que prometía algo que no existe) y `curp.sexos`.

**Comportamiento.**
- `repetibles` confirma con el módulo `modal` («Quitar fila N», foco en «Volver sin cambios»), nunca con `window.confirm`.
- En la franja del borrador, «Recuperar borrador» pasa a secundario (un solo botón guinda por pantalla). «Empezar de nuevo» lleva el foco a «Conservar», no al botón que borra, y ese botón dice «Descartar borrador».
- El aviso del visor lleva el icono de su tono.
- El periodo de fechas se anuncia en día/mes/año.
- La falla de la ubicación del dispositivo en el mapa se ve en pantalla.
- El ejemplo de captura interna confirma con consecuencias y el verbo completo.

**Reglas.**
- Se resolvieron contradicciones: cuándo se mueve el foco (FRM-03 y FRM-40), un botón relleno por pantalla y por diálogo (FRM-34), qué se confirma y qué no (FRM-38), la franja del borrador tal como es (FRM-42), y lo que puede llevar el borrador del dispositivo y el proveedor (FRM-43 y FRM-54).
- Se corrigió lo que no coincidía con el código (FRM-12, 33, 36, 44, 49, 50, 58, 71, 77 a 80) y la redacción de un solo tema (FRM-05, 10, 24, 25, 53, 57, 73, 83, 84, 85).
- FRM-57 (anonimato) y FRM-83 (etiquetas de estado) pasan a OPCIONAL, porque aplican sólo cuando el trámite admite anonimato o la pantalla muestra estados.
- El índice de `docs/01` lista los tramos de cada sección.

**Documentación.**
- Conteos al día: 30 módulos, 86 reglas, 76 pares, 30 iconos, A01 a A11 y A13 a A16.
- pdf.js en las listas de bibliotecas.
- La guía de decisión ya incluye resultado, estado, secuencia, avisos, `data-contexto`, texto corrido y el proveedor de archivos.
- La guía de estilo se corrigió: pesos de los títulos, rótulo, `--guinda-cl` y `--gris`, puntos de corte, el icono `archivo` y una sección de botones y avisos.
- La trazabilidad tiene los módulos nuevos. Los encabezados de los módulos describen su contrato actual.
- Las bajadas largas de las tres guías usan `.texto-corrido`.
- Se regeneraron las 41 capturas de evidencia.

**Pruebas**: una nueva en `07-correcciones` (42 en total); las de confirmación esperan «Volver sin cambios».

**Queda para después** (en `guia-visual/pendientes.js` no hay cambios): dividir las reglas muy cargadas (FRM-24, FRM-30, FRM-39, FRM-43, FRM-44) en reglas más simples; poner título a los avisos de envío fallido; capturas de las piezas nuevas (resultado, estado, visor).

## 1.5.0 · 2026-10-18

Cuatro hallazgos de la auditoría completa del sistema de acreditaciones del 18 oct. El borrador gana un proveedor de archivos, por eso es versión menor.

- **P145 · La tabla no parte botones, folios ni fechas** (módulo `tabla`, FRM-24): `.tabla-valor` llevaba `overflow-wrap: anywhere`, así que en computadora una columna se encogía hasta partir palabras dentro de botones, folios y fechas («Revisa / r», «Abr / ir», «10/10/20 / 26»). Ahora es `break-word`: una palabra se parte sólo si no cabe en su renglón. En computadora, `.btn`, `.btn-enlace` y `.mono` de la tabla no se parten, y la columna de acciones (la de encabezado sólo para el lector) toma el ancho de sus botones. El folio va en `<span class="mono">`. El proyecto puede quitar de `apd.css` sus reglas de `.tabla-bandeja .tabla-valor`, `.mono`, `.btn` y `.btn-enlace`.
- **P146 · Un solo «Hoja 1 de 2» en el visor** (módulo `visor`, FRM-24): el contador aparecía en la barra y otra vez debajo de cada hoja. Ahora va sólo en la barra; al lector se lo sigue diciendo el nombre de cada hoja.
- **P147 · Rótulos como en la ficha** (módulos `tabla` y `revision`, FRM-24 y FRM-05): en la tarjeta del teléfono y en «Revisa antes de enviar» el rótulo iba en negritas, y en la revisión, sobre fondo gris. Ahora, como en la ficha, el rótulo va en gris y peso normal, sin fondo, y el dato destaca (semi negritas). En la tabla de computadora el dato sigue en peso normal.
- **P148 · Borrador que empieza con la persona y archivos con proveedor** (núcleo y módulo `archivos`, FRM-42 y FRM-43): el borrador guardaba también lo que la página escribía al precargar una solicitud, como si lo hubiera capturado la persona, y no conservaba los archivos. Ahora el borrador empieza con el primer gesto de la persona en el formulario (un evento confiable: escribir, elegir, tocar, soltar un archivo); lo que la página escriba antes no lo crea. Los archivos siguen fuera del almacén del dispositivo, pero la página puede dar un proveedor: `FormKit.iniciar(form, { borradorArchivos: { guarda(campo, archivos), lee(campo), borra(campo) } })`. Al escribir el borrador recibe los archivos originales, al recuperarlo los devuelve y al descartarlo o enviar se le avisa. Los módulos se suscriben con `ctx.alBorrador`. El proyecto puede quitar su borrador propio de `app/solicitud.js` y pasar su almacén de documentos como proveedor.

**Pruebas**: cuatro casos nuevos en `07-correcciones` (41 en total), con una página nueva que precarga una solicitud y guarda sus documentos con un proveedor (`pruebas/paginas/borrador.html`).

## 1.4.4 · 2026-10-18

Dos hallazgos de la revisión de pantallas del sistema de acreditaciones del 18 oct. 86 reglas (FRM-86 nueva).

- **P134 · El límite de 70 caracteres es sólo del texto corrido** (núcleo, FRM-86 nueva): `.bajada` y `.ayuda-bloque` llevaban `max-width: 70ch`. En una tarjeta ancha, una bajada de una oración o una línea de datos pasaba al segundo renglón aunque sobrara espacio, y se leía como dos cosas distintas. Ahora ocupan el ancho de su tarjeta. El límite de lectura queda en la clase nueva `.texto-corrido`, para varios párrafos que se leen de seguido. Para las líneas de datos (folio · fechas · revisión) hay `.linea-datos` con cada dato en `.linea-datos-item`, que no se parte: si no cabe, pasa completo al renglón siguiente. El proyecto puede quitar de `apd.css` su `max-width: none` y cambiar `APD.meta` por este marcado.
- **P135 · Motivos frecuentes completos y sin parecer elegidos** (módulo `chips`, FRM-25): los chips fijos tenían un ancho máximo de 240 px y se encogían en la fila, así que un motivo largo («No coincide con el nombre de la cuenta») se partía en dos renglones. Ahora no se encogen (si no caben, pasan completos al renglón siguiente) y sólo se parten si son más largos que la fila entera. Al pasar el cursor sólo cambia el borde: el fondo azul queda para la respuesta elegida. El proyecto puede quitar sus reglas de `.chip-fijo` en `apd.css`.

**Pruebas**: dos casos nuevos en `07-correcciones` (37 en total). La muestra de chips de la guía suma un motivo largo y hay un par «sí y no» de la línea de datos.

## 1.4.3 · 2026-10-18

- **P127 (ajuste, decisión de la Secretaría)** (módulo `archivos`, FRM-53): una foto a la que no se le pueden quitar los metadatos ya no se rechaza; se agrega como está, aunque lleve su ubicación. Lo demás de la 1.4.2 sigue: sin `conservarExif` la foto viaja siempre recodificada y sin EXIF, y si no se puede recodificar, al JPG se le quitan los metadatos. Sólo queda con metadatos una imagen que no es JPG y que el navegador no pudo recodificar, un caso raro. Se retira el mensaje `archRechazoExif` (156 mensajes).

## 1.4.2 · 2026-10-18

Seis hallazgos del sistema de acreditaciones: su auditoría integral del 17 oct (P127 a P130) y su paso a la 1.4.1 (P126 y P131). 85 reglas (FRM-85 nueva).

- **P126 · Una etiqueta de estado larga se parte en renglones** (módulo `estado`, FRM-83): llevaba `white-space: nowrap`, así que en teléfono una etiqueta larga ensanchaba su tarjeta o su tabla más allá de la pantalla. Ahora se parte, con `max-width: 100%`. Sólo dentro de una `.tabla` en computadora (desde 760 px) va en una línea. El proyecto puede quitar sus reglas de `.estado` y `.tabla-bandeja .estado` en `apd.css`.
- **P127 · La ubicación de una foto ya no se cuela** (módulo `archivos`, FRM-53): la versión recodificada, sin EXIF, sólo se usaba si pesaba menos que la original. Si la foto ya venía comprimida o no se podía recodificar, viajaba la original con su EXIF y su ubicación GPS aunque `conservarExif` fuera falso. Ahora, sin `conservarExif`, la foto viaja siempre recodificada, aunque pese más. Si no se puede recodificar, al JPG se le quitan los metadatos (EXIF, XMP e IPTC) y otra imagen no se agrega, con su motivo (mensaje `archRechazoExif`, 157 en total).
- **P128 · Fechas en 24 horas** (núcleo, acuse y resultado; FRM-06 y FRM-42): la fecha del acuse y la del borrador salían en 12 horas con «p.m.». Ahora una sola función, `FormKit.utilidades.fechaHora`, las escribe en la zona de la Ciudad y en 24 horas («17 de octubre de 2026 a las 23:27»). El resultado usa el mismo reloj. Con `FORMKIT_CONFIG.fechas.horas24 = false` vuelven las 12 horas. El borrador ya usa también la zona de la Ciudad.
- **P129 · El RFC conserva la Ñ** (formato `rfc`, FRM-30): al quitar los acentos se quitaba también la tilde de la Ñ, y un RFC con Ñ se guardaba con N, sin aviso, en el navegador y en el servidor. Ahora se quitan los acentos y la Ñ se queda, también si llega descompuesta. Caso nuevo en el probador de la guía.
- **P130 · Logotipo ligero** (FRM-85 nueva): `logotipo-sedema.png` medía 3829 px de ancho (110 KB) para mostrarse a 48 px de alto. Ahora mide 477 × 96 px, el doble de lo que se muestra (27 KB). Los `<img>` de las plantillas, los ejemplos y las tres guías dicen su tamaño real. El original quedó fuera del paquete.
- **P131 · `FormKit.aviso` con pasos y enlaces** (núcleo, FRM-39 y FRM-84): sólo recibía texto, y armaba el cuerpo como `span.aviso-texto`, donde una lista no es válida. Ahora el cuerpo es `div.aviso-texto`, `texto` puede ser un nodo (un párrafo con un enlace) y `pasos` pone la secuencia «qué sigue». Un `<p class="aviso">` que se le pase se cambia por un `<div>` con sus mismos atributos. El proyecto puede quitar `APD.aviso`.

**Pruebas**: cuatro casos nuevos en `07-correcciones` (35 en total) y dos en `06` (RFC con Ñ y tamaño del logotipo).

## 1.4.1 · 2026-10-17

Dos hallazgos más del sistema de acreditaciones: P118 completo (con las familias que propuso el proyecto) y P119. 84 reglas (FRM-84 nueva) y 30 iconos (`archivo`, nuevo).

- **P118 · Las etiquetas de estado, en las cinco familias del proyecto** (módulo `estado`, FRM-83): la 1.4.0 tenía un tono gris «borrador». Ahora son las familias que el proyecto ya probó, según a quién le toca qué: hecho (`estado-ok`, verde), te toca actuar (`estado-atencion`, ámbar, también un borrador sin enviar), en marcha (`estado-proceso`, azul), cerrado sin éxito (`estado-rechazo`, rojo) y terminado (`estado-terminado`, gris, con el icono nuevo `archivo`). `estado-borrador` deja de existir. Una etiqueta sin familia se avisa en la consola. El módulo `resultado` usa las mismas cinco: su tono `neutro` pasa a `terminado` y se suma `proceso` (pares N23 y N24).
- **P119 · La secuencia «qué sigue» sirve en cualquier pantalla** (núcleo, FRM-84 nueva): sólo existía dentro del acuse (centrada, con su ancho y su filete). Un resultado del personal, un aviso o la ficha de un trámite con varias acciones en orden terminaban encadenándolas en un párrafo. `.secuencia` y `.secuencia-item` pasan al núcleo; el acuse sólo las centra y les pone su filete. `FormKit.resultado` recibe `pasos` y los pone como secuencia «Qué sigue» (mensaje `resultadoQueSigue`, 156 en total). La guía muestra un aviso con una secuencia y un par «sí y no». El proyecto puede convertir sus párrafos de pasos en `<ol class="secuencia">`.

**Pruebas**: un caso nuevo en `07-correcciones` (31 en total) y el de las etiquetas, con las cinco familias.

## 1.4.0 · 2026-10-17

Seis hallazgos del sistema de acreditaciones al revisar sus avisos y confirmaciones. Trae dos módulos nuevos, «resultado» y «estado», por eso es versión menor. 30 módulos y 83 reglas (FRM-82 y FRM-83 nuevas).

- **P113 · Confirmación con consecuencias y resultado de una decisión** (módulos `modal` y `resultado`, FRM-38 y FRM-82 nueva): `FormKit.confirma` preguntaba igual para guardar una nota que para cerrar un trámite. Ahora recibe `consecuencias` (lista de lo que pasará) e `irreversible` («No se puede deshacer.», con su icono), las dos dentro de la descripción que oye el lector. «Volver sin cambios» es la salida por omisión. La consola avisa si el botón no repite el verbo. El foco inicial ya iba a la opción segura; ahora una prueba lo comprueba. El módulo nuevo `resultado` (`FormKit.resultado`) muestra el desenlace para el personal: un título con el resultado, «Quedó guardado a las HH:MM · quien» en la hora de la Ciudad (con la fecha si no fue hoy), el motivo citado tal cual y la acción para seguir. Además oculta el panel de decisión y lleva el foco al título. El proyecto puede quitar `APD.pintaDesenlace` y `APD.confirma`.
- **P114 · Botón de peligro relleno** (núcleo, FRM-34): `.btn-peligro` pasa a rojo relleno con texto blanco (pares C42 y C43), para el botón que hace el daño dentro de su confirmación. Variante nueva `.btn-peligro-contorno` (la de antes) para el botón que la abre. Los sistemas que usaban `.btn-peligro` fuera de una confirmación lo cambian a `.btn-peligro-contorno`. El proyecto puede quitar su regla de `.btn-peligro` en `apd.css`.
- **P115 · Avisos con título e icono por tono** (núcleo, FRM-39): `.aviso-titulo` (en su propio renglón) dice de un vistazo si algo salió bien, quedó pendiente o se rechazó. El icono de su tono va siempre. `FormKit.aviso(lugar, { tono, titulo, texto, foco })` lo pinta con su icono y su rol, y recibe el foco cuando responde a una acción. El proyecto puede quitar `APD.aviso`.
- **P116 · Resumen de errores con contexto** (núcleo, FRM-28): `data-contexto` en el campo o en un elemento que lo rodea pone de cuál se trata antes de cada mensaje («Identificación oficial: …»). Los títulos hablan de respuestas, no de campos («Para continuar, revisa 2 respuestas.»). Cuando rechaza el servidor, el título lo dice («No se pudo enviar: revisa 1 respuesta.», mensajes `resumenServidorUno` y `resumenServidorVarios`). El proyecto puede quitar sus `span.contexto-resumen` y sus `resumenUno`/`resumenVarios` propios.
- **P117 · Todo anuncio también se ve** (núcleo, FRM-40): `FormKit.anuncia(texto, { visible: elemento })` escribe el texto en ese elemento, lo muestra y lo anuncia. El segundo argumento `true` sigue valiendo. Tres piezas del estándar que sólo se oían ya se ven: el límite de filas de `repetibles` (al tocar «Agregar» con el máximo, ahora dice por qué), el campo de `archivos` lleno y la descarga que falla. Los textos de `descarga` pasan a `mensajes`.
- **P118 · Etiquetas de estado** (módulo `estado` nuevo, FRM-83 nueva): cinco tonos con significado fijo, cada uno con su icono: borrador, proceso, atención, ok y rechazo. Texto de 4.5:1 o más (pares C45 a C49). El icono lo pone el módulo; `FormKit.estado(el, { tono, texto, anuncia })` lo cambia. El proyecto pasa sus nueve tonos a estos cinco y quita los suyos de `apd.css`.

Mensajes nuevos (155 en total): `resumenServidorUno`, `resumenServidorVarios`, `resumenContexto`, `confirmaTitulo`, `confirmaSi`, `confirmaNo`, `confirmaConsecuencias`, `confirmaIrreversible`, `resultadoHora`, `resultadoFechaHora`, `resultadoMotivo`, `descargaPreparando`, `descargaLista` y `descargaError`. Cambian `resumenUno` y `resumenVarios`.

**Pruebas**: seis casos nuevos en `07-correcciones` (30 en total), sobre una página nueva de revisión documental (`pruebas/paginas/desenlace.html`). El de archivos llenos (P71) comprueba también la frase visible.

## 1.3.4 · 2026-10-17

Tres hallazgos del sistema de acreditaciones (sus pantallas de grupos y su configuración en «usted»). P110 y P111 son los que el proyecto registró primero como P106 y P107.

- **P110 · La tabla se inicia sola y vuelve a leer sus encabezados** (módulo `tabla`, FRM-24 y FRM-71): sólo se iniciaba cuando la página iniciaba un formulario, así que en una página de pura consulta las celdas no mostraban su encabezado en teléfono. Además leía los encabezados una sola vez: si el formulario arrancaba antes de que la página pintara un encabezado calculado, el rótulo quedaba vacío. Ahora la tabla se inicia sola al cargar la página, haya o no formulario. Con `formkit:tabla` vuelve a leer los encabezados actuales y prepara el orden de las columnas que ya tienen texto. Los rótulos que pone el módulo llevan `data-etiqueta-auto`; los escritos en el HTML no se tocan. `FormKit.tabla.inicia()` sirve para tablas agregadas después. El anuncio «Ordenado por…» pasa a `mensajes` (`tablaOrdenada`). El proyecto puede quitar el `data-etiqueta` que pone a mano en «Grupos».
- **P111 · Un formulario se inicia una sola vez** (núcleo, FRM-71): `FormKit.iniciar` no revisaba si el formulario ya estaba iniciado. Un formulario que arrancaba solo al cargar y que la página volvía a iniciar con sus opciones quedaba con los escuchas duplicados (un clic, dos envíos). Ahora la segunda llamada le suma las opciones nuevas (por ejemplo `enviar`) y devuelve la misma instancia. `data-formkit="manual"`, que no arranca solo, queda documentado en `docs/06`. El proyecto puede seguir usándolo, aunque ya no hace falta. De paso, lo que un módulo agrega a las opciones (el acuse agrega su `alEnviar`) queda en ese formulario y ya no cambia el `FORMKIT_OPCIONES` de la página; el acuse llama al `alEnviar` y al `alFallar` de la página que haya en el momento del envío.
- **P112 · La fecha del mensaje de límite en día/mes/año** (formato `fecha`, FRM-30): «La fecha no puede ser anterior al 2026-10-21» mostraba el `min` y el `max` tal como se escriben en el HTML. Ahora dice «anterior al 21/10/2026», como ya lo hacía el formato `fecha-dma`. El proyecto puede quitar la conversión de la fecha en sus mensajes (`app/config-usted.js`).

**Pruebas**: dos casos nuevos en `07-correcciones` (24 en total), uno en `06` (28) y una página de prueba sin formulario (`pruebas/paginas/consulta.html`).

## 1.3.3 · 2026-10-17

Cinco hallazgos más del sistema de acreditaciones (su documento de hallazgos abiertos del 17 oct y la auditoría visual de ese día), más el nombre propuesto para P97.

- **P90 · El esquema lee sólo el `<form>`** (`esquema-desde-html.mjs`, FRM-33): leía toda la página, así que un control fuera del formulario (la casilla «Marcarla para revisar» de un examen) se tomaba como parte del último campo y lo volvía «casilla». Ahora sólo cuenta lo que está dentro de los `<form>`; sin `<form>`, toda la página. El proyecto puede quitar de `probar-esquemas.mjs` la extracción del `<form>`.
- **P99 · La lista con búsqueda no se abre sola** (módulo `combo`, FRM-19): se abría y anunciaba con cualquier cambio de valor, también cuando la página llenaba el campo al retomar un borrador, y la lista tapaba la pregunta siguiente. Ahora sólo se abre cuando la persona escribe en el campo. Su texto «No está en la lista…» pasa a `mensajes` (`comboLibre`). El proyecto puede quitar el cierre de la lista en `APD.avisa`.
- **P102 · Cabecera, contenido y pie alineados**: `.pagina` pone su margen lateral por dentro del ancho de página y la cabecera y el pie por fuera, así que en computadora el logotipo, el título y el pie empezaban antes que el contenido. Token nuevo `--ancho-contenido` (el ancho de página menos los dos márgenes) para `.cabecera-int` y `.pie-int`. El proyecto puede quitar sus reglas de `.cabecera-int` y `.pie-int` en `apd.css`.
- **P103 · Tabla en computadora** (módulo `tabla`, FRM-24): la última celda conserva la línea de la fila (la regla que la quitaba era para las tarjetas del teléfono) y el contenido va centrado en vertical, alineando los botones con el texto.
- **P104 · Tabla en teléfono** (módulo `tabla`, FRM-24): cada celda es una rejilla fija rótulo | valor. El módulo pone el contenido de la celda en `.tabla-valor`, así un valor largo se parte en renglones a la derecha de su rótulo en lugar de bajar entero, también en celdas con varios elementos. Sin rótulo (acciones), el valor ocupa toda la tarjeta.
- **P97 (complemento)**: además del nombre automático de la 1.3.2, `data-chips-etiqueta` cambia la parte de la etiqueta en el nombre del grupo, como propuso el proyecto («Motivos frecuentes para Identificación oficial», con `mensajes.chipsFijos` = «Motivos frecuentes para {etiqueta}»).

**Pruebas**: tres casos nuevos en `07-correcciones` (22 en total) y uno en `06` (27).

## 1.3.2 · 2026-10-17

Cuatro hallazgos del sistema de acreditaciones al pasar a la 1.3.1.

- **P95 · Los mensajes de los formatos y de las cruzadas se cambian con la configuración** (FRM-11): estaban escritos dentro de cada formato, así que un sistema que habla de usted no podía cambiarlos con `FORMKIT_CONFIG.mensajes`. Ahora los 44 textos de formatos (`fmt…`, 37) y cruzadas (`cz…`, 7) viven en `mensajes`, con la misma redacción de antes (137 mensajes en total), y cada formato y cada cruzada reciben la configuración del formulario. En el servidor, `validaPayload(…, { mensajes })` los cambia sin pasar toda la configuración. El mismo defecto dejaba sin efecto, en los formatos, dos ajustes documentados: el ámbito del código postal y de las coordenadas (`ambito`) y el dígito verificador de la CURP (`curp.verificarDigito`). Ya se leen de la configuración del formulario.
- **P96 · El visor encuentra pdf.js en la copia del proyecto** (módulo `visor`, FRM-24): sólo lo deducía si el estándar estaba en `codigo/` o `dist/`. Ahora lo busca en `vendor/pdfjs-dist/`, junto a la carpeta que contiene `modulos/` (`sitio/formkit/` → `sitio/vendor/pdfjs-dist/`). Si no lo encuentra, avisa en la consola dónde lo buscó y que se indica con `FORMKIT_CONFIG.visor.pdfjs`.
- **P97 · Grupos de respuestas frecuentes con nombre distinto** (módulo `chips`, FRM-25): si varios campos comparten etiqueta, a cada grupo se le agrega el título de su sección (por ejemplo, «Respuestas frecuentes para ¿qué debe corregir?, Identificación oficial») o, si no hay, su número de orden. `data-chips-fijos-nombre` le da un nombre propio.
- **P98 · Cada «Mostrar» dice de qué campo es** (núcleo, FRM-30): el lector de pantalla oía «Mostrar la contraseña» en los dos botones de «Crea tu cuenta». Ahora oye «Mostrar: Contraseña» y «Mostrar: Confirma tu contraseña» (mensaje `contrasenaLector`).

**Pruebas**: dos casos nuevos en `07-correcciones` (19 en total); la página de prueba suma una confirmación de contraseña, dos campos de motivos con la misma etiqueta y un mensaje en «usted».

## 1.3.1 · 2026-10-17

Dos hallazgos más del sistema de acreditaciones (su versión 0.29, «Crear cuenta» y «Mi perfil»).

- **P86 · Errores del servidor junto a su campo**: ya estaba resuelto desde la 1.1.0 (P41). El proyecto lo encontró porque sigue con la copia 1.0.0; al actualizar puede quitar `APD.pintaErrores`.
- **P87 · El aviso de un envío fallido ya no se oculta con el foco** (núcleo, FRM-44): se ocultaba en cuanto otro elemento recibía el foco, así que al pulsar un botón de abajo el aviso desaparecía, el botón subía a media pulsación y el clic se perdía. Ahora se queda hasta que la persona cambia un dato o vuelve a enviar. El proyecto puede dejar de evitar que «Cancelar» mueva el foco. Prueba nueva en `07` (17 en total), que con el código anterior fallaba.

## 1.3.0 · 2026-10-17

Dos hallazgos más del sistema de acreditaciones (su versión 0.27, cotejo de documentos). Trae un formato nuevo, por eso es versión menor. El proyecto puede quitar `app/folio-fiscal.js` y, si lo desea, los `div` que envolvían cada sección condicional de `cotejo.html`.

- **P81 · Condiciones en cualquier elemento** (`esquema-desde-html.mjs`, FRM-07): ya estaba resuelto desde la 1.1.0. Al corregir P38, el esquema empezó a leer las condiciones de todas las etiquetas abiertas que rodean al campo (`section`, `article`, `fieldset`, no sólo `div`), y el servidor las exige todas. El proyecto lo encontró con una copia anterior. Lo que seguía mal era la documentación: `docs/06` decía «en un `div` que agrupa varias»; ahora dice «en cualquier elemento». Prueba nueva en `06` con una `<section data-si>` y un `<article data-si>` dentro de ella.
- **P82 · Formato «folio-fiscal»** (FRM-30): el folio fiscal (UUID) de una factura, 32 dígitos hexadecimales en grupos 8-4-4-4-12 (36 caracteres). Se acepta en minúsculas, sin guiones o con espacios alrededor, y se guarda en mayúsculas con guiones, igual en el navegador y en el servidor. Comprueba la forma, no que la factura exista. «folio» sigue siendo para folios de trámite o de acuse. Casos en el probador de la guía (también los de «fecha-dma», que no tenían), `docs/03` y `docs/05`.

**Pruebas**: dos casos nuevos de servidor en `06` (26 en total).

## 1.2.1 · 2026-10-17

Tres hallazgos más del sistema de acreditaciones (sus versiones 0.21 y 0.22). Son ajustes de piezas que ya existían, por eso es versión de parche. El proyecto puede quitar `app/archivos-lleno.js`, `app/ver-contrasena.js` y sus reglas en `apd.css` (`.tarjeta.acuse`, `.rev-dato-valor`, `.contrasena-caja`, `[data-lleno]`).

- **P71 · Archivos con el máximo cargado** (módulo `archivos`, FRM-52): con el máximo ya cargado, «Elegir archivo» y la cámara se ocultan (`data-lleno` en `[data-archivos]`), se anuncia y el foco pasa a «Quitar»; al quitar el archivo vuelven. Antes seguían a la vista y la persona creía que no había subido nada. El archivo listo se ve en verde, con su estado escrito (par de contraste nuevo C41). Con un solo formato, el texto dice «Formato admitido»; el singular de «Un archivo de hasta 5 MB» ya venía de la 1.1.0 (P39).
- **P72 · Acuse y revisión** (módulos `acuse` y `revision`, FRM-05 y FRM-06): la tarjeta del acuse conserva su relleno lateral (`.acuse` le quitaba el de la tarjeta y en teléfono los botones quedaban pegados a la orilla), y las dos plantillas y la encuesta de ejemplo terminan el acuse con una acción principal para seguir («Volver al inicio»). En la revisión, «Editar» se queda arriba y a la derecha del valor aunque éste ocupe varios renglones.
- **P73 · «Mostrar» / «Ocultar» dentro del campo** (núcleo, FRM-30; mejora P42 de la 1.1.0): el botón va dentro del campo de contraseña, a la derecha, y cambia su texto entre «Mostrar» y «Ocultar» (el lector oye «Mostrar la contraseña»), con `aria-pressed`. El núcleo envuelve el control en `.contrasena-caja`, que en una `.fila` ocupa el renglón del control. Al enviar, la contraseña vuelve a ocultarse.

**Pruebas**: dos casos nuevos en `07-correcciones` (16 en total) y el de la contraseña ampliado.

## 1.2.0 · 2026-10-17

Cuatro hallazgos más del sistema de acreditaciones de poda y dictaminación, de su segunda revisión (bandeja de revisión documental y perfil del dictaminador). Trae piezas nuevas (un módulo y un formato), por eso es versión menor. El proyecto puede quitar sus soluciones provisionales: `app/visor.js` (con la copia de pdf.js de `construir-sitio.mjs`), `app/fecha-dma.js` y los botones `.sugerencia`.

- **P65 · Respuestas frecuentes fijas** (módulo `chips`, FRM-25): `data-chips-fijos="Texto uno|Texto dos"` muestra siempre esa lista, por ejemplo los motivos para observar un documento. No guarda nada en el dispositivo, así que se admite también en datos personales. En un texto largo, el chip agrega su texto al final («No se lee completo. Falta una página.») y deja el foco para completarlo; en un campo corto, lo pone como respuesta. Muestra en la guía («Chips de uso frecuente»).
- **P66 · Tabla filtrada** (módulo `tabla`, FRM-24): el rayado alterno cuenta sólo las filas visibles (`:nth-child(even of :not([hidden]))`). En teléfono, la columna cuyo encabezado es sólo para lector de pantalla (acciones) ya no muestra su rótulo: el módulo lo marca con `data-etiqueta-oculta`. De paso se corrigió que una fila con `hidden` se siguiera viendo, porque la regla de la tabla le ganaba al atributo (FRM-69). La muestra de la guía trae una fila filtrada y el encabezado de acciones sólo para lector de pantalla.
- **P67 · Visor de documentos** (módulo nuevo `visor`, OPCIONAL; 28 módulos; FRM-24): para quien revisa lo que se cargó. Muestra todas las hojas del PDF, una debajo de otra, con contador de hoja, acercar y alejar, ajustar al ancho, girar y abrir en otra pestaña; también imágenes. En computadora queda fijo junto a la revisión (`.visor-area`) sin quitarle el foco a quien revisa; en teléfono se abre a pantalla completa, y Escape lo cierra con el foco de vuelta en «Ver documento». Se abre con `data-visor-url` o con `FormKit.visor.abre(…)`. Tomado del proyecto (`app/visor.js`, con `FormKit.visor` en lugar de un global del proyecto y los textos de tú), con dos agregados: imágenes y, si pdf.js no se puede cargar, el visor del navegador con aviso. Muestra en la guía con un PDF de dos hojas y una imagen ficticios (`guia-visual/muestras/`); casilla en «¿Qué necesito?».
- **pdf.js 4.10.38** (Mozilla, Apache-2.0) entra a `vendor/pdfjs-dist/` con sus tipografías y su huella en `vendor/MANIFIESTO.json`, bajado del registro de npm. Es la versión del proyecto y es posterior a la 4.2.67, que corrige la ejecución de código desde un PDF malicioso; además se abre con `isEvalSupported: false`. `herramientas/vendor.mjs` ahora copia carpetas enteras (`carpetas`) y funciona en Windows: npm con shell y copia que sobrescribe en carpetas de OneDrive.
- **P70 · Fecha de nacimiento sin calendario** (formato nuevo `fecha-dma`, FRM-20 y FRM-30): se escribe día/mes/año (23/07/1985; también con guiones, puntos, espacios, los ocho dígitos juntos o la forma AAAA-MM-DD del autocompletado) y se envía como DD/MM/AAAA. Debe ser una fecha real, del año 1900 en adelante y, con `data-no-futura`, no posterior a hoy, en el navegador y en el servidor. La escritura se acomoda sola (módulo `fecha`): al completar el día pasa al mes y al completar el mes pasa al año, y un 4 se vuelve 04/. La edad se calcula igual que con `fecha`, y la CURP escribe la fecha derivada en ese formato. La cruzada `curp-fecha` acepta las dos formas de fecha; `curp-fecha-dma` es el mismo cruce con el nombre del proyecto. El bloque listo «Fecha de nacimiento y edad» la usa.

**Pruebas**: cuatro casos nuevos en navegador en `07-correcciones` (14 en total) y uno de servidor en `06` (24). `pruebas/ayudas.mjs` y el servidor local de la guía sirven `.pdf` y `.ttf`.

## 1.1.0 · 2026-10-16

Primera versión corregida con lo que encontró un proyecto real: el sistema de acreditaciones de poda y dictaminación, construido con la 1.0.0. Tres fallas impedían que un formulario funcionara tal como viene (P46, P38, P37). Se corrigen junto con las de validación, accesibilidad y textos, y con cuatro mejoras de estilo de una segunda revisión (S2-1 a S2-4). Al pasar a esta versión, el proyecto puede quitar sus soluciones provisionales. Incluye también los cambios del 14 de octubre (más abajo).

**Fallas que impedían el funcionamiento**

- **P46 · El servidor rechazaba los archivos obligatorios** (`validar.mjs`): los buscaba en `datos`, donde el navegador no los manda. Ahora la revisión de datos salta los campos de archivos y los datos calculados, y los archivos obligatorios se buscan en `payload.archivos`. Prueba nueva con el envío tal como lo arma el navegador.
- **P38 · El esquema perdía las condiciones anidadas** (`esquema-desde-html.mjs`): tomaba sólo el bloque `data-si` más cercano. Ahora guarda todas, de afuera hacia adentro (`condiciones`; `si` sigue siendo la más cercana), y `validar.mjs` exige todas. Además, ya no toma como campos los que están dentro de un comentario HTML.
- **P37 · La lista con búsqueda no aceptaba el catálogo documentado** `{filas, fuente, corte, es_ficticio}` (`combo.js` y el servidor): ahora acepta el arreglo o el objeto y quita los nombres repetidos.

**Validación y núcleo**

- **Dato calculado por la página** (`data-auxiliar`): un `<input type="hidden">` que llena el código de la página cuenta en condiciones y cruzadas, pero no se valida, no entra al borrador y no se envía. El servidor lo vuelve a calcular (`opciones.auxiliares`) y rechaza el envío que lo traiga.
- **Cruzadas con un rol opcional**: `opcionales: ['rol']` en la definición deja correr la cruzada con ese rol vacío (por ejemplo, exigir X en la CURP cuando no hay segundo apellido). Igual en el servidor.
- **P44 · Las cruzadas se repiten al cambiar el otro dato**: al salir de cualquier campo de una cruzada, o al elegir una opción, se revisa también el campo que la declara, si ya tiene valor.
- **P41 · Errores del servidor junto a su campo**: `FormKit.marcaError(campo, mensaje)` (y `instancia.marcaError`). Un rechazo con `{errores: [{campo, mensaje}]}`, la forma que devuelve `validar.mjs`, se pinta en cada campo y en el resumen; por pasos, se abre el primer paso con error (gancho `erroresServidor`).
- **P40 · Paso decimal**: `step="0.5"` ya rechaza 2.3 («Usa múltiplos de 0.5»), contando desde el mínimo como en HTML y con tolerancia de redondeo; `step="1"` dice «Escribe un número entero, sin decimales». El servidor usa el mismo archivo.
- **P52 · Condiciones encadenadas en el navegador**: una condición que mira un campo oculto lo toma como vacío, y las condiciones se aplican hasta que nada cambie. Navegador y servidor piden lo mismo.
- **P61 · Mínimo o máximo según otra respuesta**: `data-min-segun="clave"` y `data-max-segun` con la función `FORMKIT_CONFIG.limitesSegun.clave(datos)`. El campo se revisa de nuevo al cambiar la respuesta de la que depende, y el servidor recibe la misma función (`opciones.limitesSegun`; si falta, lo anota en `senales`).

**Accesibilidad, textos y plantillas**

- **P47 · `aria-required` sólo en `input`, `select` y `textarea`**: ya no se pone en el botón de la zona de carga (axe `aria-allowed-attr`).
- **P39 · Textos de archivos en singular** cuando se admite uno solo («Un archivo de hasta 5 MB», «sólo se admite un archivo»), y JPEG una sola vez en la lista de formatos (`formatosArchivo`).
- **Cámara frontal**: `capture="user"` documentado para una fotografía de la persona («Fotografía de frente»); `capture="environment"` sigue para las evidencias.
- **P56 · Una sola respuesta va en lista** (FRM-16): la lista con el círculo visible es la forma por omisión en la guía de decisión, el manifiesto, la guía visual y la plantilla por pasos («Tipo de solicitud»). La opción deshabilitada de la lista se ve atenuada. Las tarjetas quedan como variante.

- **P45 · Distintivo de versión con tokens**: módulo nuevo `version` (OPCIONAL, sólo CSS; 27 módulos): la hoja de la plantilla de versión del SIA rehecha con los tokens del estándar, que pasa el auditor de CSS. Fijo abajo a la izquierda, sin recibir toques, con tres estados (de prueba en dorado, instalado en el SIA en gris, sin leer en guinda) y en su lugar al imprimir. Va dentro del pie (`<footer>`), para que axe no lo marque fuera de una región. Ficha y muestra en la guía, casilla en «¿Qué necesito?», `docs/03`; par de contraste nuevo C40 (dorado legible sobre beige, 4.80:1).

**Mejoras**

- **P42 · «Mostrar contraseña»**: todo campo de contraseña trae el botón, con `aria-pressed`; `data-sin-mostrar` lo quita. Muestra en la guía visual («El campo»).
- **P43 · La CURP contra el nombre y los apellidos** (FRM-21, `docs/05`): dos cruzadas nuevas, traídas del sistema de acreditaciones. `curp-nombre` compara las letras 1, 2, 4, 14 y 16 con el nombre y el primer apellido: sin partículas, con el segundo nombre si el primero es MARÍA o JOSÉ, la Ñ como X y la palabra altisonante. `curp-segundo-apellido` compara las letras 3 y 15 con el segundo apellido y, si no lo hay, exige X en las dos. La segunda usa el rol opcional de esta versión, en lugar del dato calculado que usaba el proyecto. Comprueban que la CURP y el nombre sean coherentes, no que la CURP exista ni que sea de quien la escribe; las reglas de formación quedan marcadas por confirmar con RENAPO. Las usan el bloque «Datos de identificación» y la plantilla de una página; para probar, Juan Pérez García con la CURP ficticia de siempre. `prefijoCurp` arma CURP ficticias coherentes para las pruebas.

**Segunda revisión: estilo de «Crea tu cuenta» (16 oct 2026)**

- **S2-1 · Ayuda de bloque** (FRM-09): `.ayuda-bloque` bajo el título de una sección dice una sola vez lo que vale para todos sus campos; el núcleo la enlaza a cada campo que le sigue, hasta el siguiente título. `auditar-campos` (D6) avisa si dos campos seguidos repiten la misma ayuda.
- **S2-2 · Opciones en línea** (FRM-16): `.opciones-lista.opciones-en-linea` para dos o tres opciones cortas sin descripción (Sí/No): una columna por opción desde 760 px y una por renglón en teléfono. La usan los Sí/No de la plantilla por pasos, del bloque «Domicilio» y de la muestra de pregunta condicional. Los botones Sí/No (`.opciones-cortas`) siguen admitidos.
- **S2-3 · Datos hermanos en una fila** (FRM-13, `docs/03`): nombre y apellidos en `.fila-3`; CURP y fecha de nacimiento, correo y su confirmación, contraseña y su confirmación en `.fila`; lo demás, en una columna. Aplicado en las dos plantillas, en el bloque «Datos de identificación» y en la muestra «El campo». En la plantilla de una página el alto queda casi igual (en escritorio, de 2332 a 2346 px): junta nombre y apellidos en un renglón, pero separa el teléfono y «Personas en tu hogar», que no son hermanos.
- **S2-4 · El ícono de ayuda no repite la ayuda visible** (FRM-24): si la ayuda visible basta, no hay ícono. `auditar-campos` (D5) lo comprueba.
- Cuatro pares nuevos en «Sí y no» de la guía visual, uno por mejora.
- **Ayuda desplegable que se salía de la pantalla** (`tooltip.css`): con el «?» cerca del borde derecho de un teléfono de 320 px, el texto abierto se salía 8 px y la página se desplazaba de lado (FRM-61). Junto a una etiqueta, el texto ahora se ancla a la etiqueta, con el ancho del campo como máximo. Lo encontró la prueba de anchos con el par nuevo de «Sí y no».

**Pruebas**: `07-correcciones` (nueva: diez casos en navegador sobre `pruebas/paginas/correcciones.html` y las plantillas) y siete casos nuevos de servidor y herramientas en `06`. Los datos de prueba de la plantilla de una página pasan a Juan Pérez García, coherentes con la CURP ficticia.

### Cambios del 14 de octubre de 2026

- **Validador del servidor corregido** (auditoría del 14 oct 2026): el punto del mapa viaja como `{type: "Point", coordinates}`, como esperan el servidor y `docs/06` (antes `tipo`, y el servidor rechazaba todo envío con punto); cada fila de un grupo repetible se valida con su patrón y con el mínimo y máximo de filas, que ahora guarda el esquema (`limitesRepetibles`) (antes el servidor exigía un campo con «#» y rechazaba todo registro de la plantilla de una página); un envío mal formado se rechaza sin detener el proceso; las claves `__proto__`, `constructor` y `prototype` no cuentan como campos; cada dato debe tener su tipo (texto, lista sólo en opción múltiple sin repetidas, punto con números dentro del ámbito, interruptor sólo «si»); los archivos sólo se aceptan en campos de archivos activos. Cuatro pruebas nuevas en `06-servidor` y, en `01-por-pasos` y `02-una-pagina`, el servidor valida lo que el navegador realmente envía.
- El estándar pasa a la carpeta común `estandares-sia/formularios`, junto a `geovisores/` y una portada de guía común (decisión de la Secretaría). Nada se publica en GitHub todavía.
- `herramientas/auditor-css.mjs`: en Windows, `path.relative` devolvía rutas con diagonal invertida y el auditor reportaba cada variable de `tokens.css` como «definida fuera de tokens.css» (1,501 falsos hallazgos). Las rutas se normalizan a diagonal normal.
- `guia-visual/index.html`: enlace de regreso a la portada común (`../../guia-visual/`). `guia-visual/artefacto.html` se regenera con cada cambio de la guía.
- `.gitattributes` en la carpeta común: finales LF y `vendor/` y licencias guardados tal cual. Sin él, Git para Windows cambiaba los finales de línea y `vendor.mjs --verificar` fallaba.
- **Asterisco de obligatorio en guinda** (decisión de la Secretaría, 14 oct 2026; revisa la C2, que lo tenía gris): FRM-10, `nucleo.css .marca-oblig`, el asterisco de la leyenda (`.leyenda-oblig`), guía de estilo, trazabilidad y guía visual. Contraste medido: C38 guinda sobre blanco 7.65:1 y C39 guinda sobre la leyenda 6.86:1; C05 ya no menciona el asterisco. Se reconstruyeron `dist/`, la guía autocontenida y el manifiesto.
- **Bloques listos** (pedido de la Secretaría, 14 oct 2026): sección nueva de la guía visual con dos secciones completas para copiar, armadas sólo con piezas del paquete. «Datos de identificación»: nombre(s), apellido paterno, apellido materno opcional, CURP y fecha de nacimiento derivada de la CURP. «Domicilio»: calle, número exterior («S/N»), número interior, manzana y lote sólo con «Sí», entre qué calles, alcaldía → colonia → CP y ubicación por enlace de Google Maps o coordenadas. Tomados de Denuncias Ambientales (DEC-08, DEC-110, DEC-120, DEC-124). Tres casillas nuevas en «¿Qué necesito?».
- **Módulo nuevo `enlace-mapa`** (OPCIONAL): lee las coordenadas de un enlace de Google Maps pegado (el último lugar marcado; el centro de la pantalla sólo con aviso; los enlaces cortos se explican) y acomoda coordenadas al revés, en grados-minutos-segundos, con coma decimal o sin el signo menos. Extraído de PR (14_buscador.js), CP (app.js), PL (util.js) y Denuncias Ambientales; once casos probados. Ficha y muestra en la guía; `docs/03` y `docs/06` actualizados; manifiesto, `dist/` y guía autocontenida reconstruidos.
- **Domicilio fuera de la Ciudad y colonia escrita** (pedido de la Secretaría): el bloque «Domicilio» abre con la casilla «Vivo fuera de la Ciudad de México» (estado de una lista de 31, municipio, colonia y código postal nacional) y, en la Ciudad, «Mi colonia no aparece en la lista» cambia la lista por un campo de texto. Tomado de Denuncias Ambientales (DEC-136 y su combobox de colonia).
- `validaciones.config.js`: `data-ambito="nacional"` en el código postal acepta cualquier código del país.
- **Corrección del servidor** (`codigo/servidor/validar.mjs`, `herramientas/esquema-desde-html.mjs`): lo que no viene en los datos cuenta como vacío, igual que en el navegador; antes, una condición `campo=` (casilla sin marcar) no se cumplía en el servidor y éste descartaba los datos de la rama visible. Un campo con condición propia dentro de un bloque condicional exige ambas (`siPadre`). Probado con siete envíos contra el validador.
- La guía ya no muestra de qué proyecto o decisión sale cada bloque (pedido de la Secretaría: es un documento común); esa historia queda en este registro.
- **Íconos de redes sociales** (pedido de la Secretaría, 14 oct 2026): cinco marcas rellenas en el sprite (`i-facebook`, `i-x`, `i-instagram`, `i-tiktok`, `i-youtube`; 29 símbolos), tomadas del pie de Árboles Patrimoniales. Componente `.redes` / `.redes-enlace` en el núcleo (44 px, borde `--borde`, par N18 3.40:1 sobre el beige del pie) y bloque listo «Redes sociales» con las cuentas que enlaza sedema.cdmx.gob.mx: Facebook, X (@SEDEMA_CDMX), Instagram (sedemacdmx) y YouTube; TikTok (@sedema_cdmx), que ese sitio no enlaza, lo confirmó la Secretaría. FRM-72, `docs/02`, `docs/03`, `docs/06` y `docs/07` actualizados: los enlaces a redes son la tercera excepción a «el ícono va con texto».
- **Menú de la guía** (pedido de la Secretaría): tres niveles que se distinguen (secciones en negritas, grupos en rótulo gris, fichas en letra normal con línea a la izquierda); el núcleo y los bloques listos tienen submenú; los módulos se agrupan por tipo (Preguntas · Ubicación y archivos · Recorrido de la página · Respuesta a la persona) y, dentro, de lo más usado a lo menos, en el menú y en la página. Antes salían en el orden del manifiesto, que mezclaba tipos (cascadas y chips quedaban después del mapa). El selector del teléfono incluye las fichas. Se corrigió el resaltado de la sección actual, que nunca se veía (`aria-current` quedaba vacío). `enlace-mapa` pasa al tipo «archivos», junto al mapa.
- **Pendientes** (pedido de la Secretaría): una sola lista en la carpeta común (`../guia-visual/pendientes.js`) que muestran la portada (todo) y esta guía (formularios y lo de los dos), con quién resuelve cada punto; lo resuelto se quita de la lista y queda en este registro.
- **Plantillas con los bloques listos** (pedido de la Secretaría; cumplen FRM-13): `una-pagina.html` pide los datos de la persona con el bloque «Datos de identificación» (nombre(s), apellido paterno, apellido materno opcional, CURP y fecha de nacimiento derivada); ya no pide «Apellido(s)» en un campo ni deriva el sexo, y la ayuda desplegable pasa a «Personas en tu hogar». `por-pasos.html`: el paso «¿Dónde?» usa el bloque «Domicilio» para un sitio de la Ciudad (calle, número exterior con «S/N», número interior, manzana y lote, entre qué calles, alcaldía → colonia con «La colonia no aparece en la lista» → CP, enlace de Google Maps y coordenadas, que mueven el punto del mapa), sin la casilla «Vivo fuera de la Ciudad de México» y con autocompletado apagado porque no es el domicilio de quien llena; el contacto pide nombre(s) y apellidos por separado. Se quitan «Referencia cercana» (la cubre «¿Entre qué calles?»), el desplegable de coordenadas y la hoja de acordeón que ya no se usaba. Pruebas 01, 02, 06 y `ayudas.mjs` actualizadas; los casos de servidor se corrieron aparte (7 de 7). Las pruebas en navegador se corrieron después (ver abajo).
- **Edad calculada y en rangos** (pedido de la Secretaría: la edad siempre se deriva de una fecha): el módulo «fecha» calcula la edad cumplida desde una fecha de nacimiento (`data-deriva="edad=…"`, zona horaria de la Ciudad) en un campo de solo lectura, también cuando la fecha viene de la CURP. Bloques listos nuevos: «Fecha de nacimiento y edad» (para formularios sin CURP; no acepta fechas futuras) y «Rango de edad» (una opción, cortes de ejemplo sin huecos ni encimados). El bloque de identificación y la plantilla de una página muestran la edad junto a la fecha. FRM-20, manifiesto, `docs/03` y `docs/06` actualizados; probados en navegador (cumpleaños hoy y mañana, fecha futura, CURP) y contra el servidor (5 casos).
- **Pruebas en navegador corridas en Windows** (76 de 76; `npm run verificar` en verde, 7 de 7): `06-servidor` y la prueba de la CURP de `04-modulos` cargaban archivos con una ruta `C:\…` que `import()` no acepta en Windows (ahora usan `pathToFileURL`); y dentro de la carpeta común el servidor de pruebas sirve `estandares-sia` con el paquete bajo `/formularios`, para que la guía encuentre la lista de pendientes (`ayudas.mjs`, `03-anchos`). Se agrega `package-lock.json` con las versiones instaladas.
- **Construcción sin cambios falsos** (pedido de la Secretaría): `construir.mjs` sólo escribe un archivo si su contenido cambió y dice «sin cambios» en los demás; la fecha `generado` del manifiesto (y de `guia-visual/manifiesto.js`) y la de cada esquema (`esquema-desde-html.mjs`) cambian sólo si cambió algo más. Probado: una segunda corrida seguida no toca ningún archivo.

## 1.0.0 · 2026-10-02

Primera versión del estándar genérico, construida a partir del análisis comparativo de los paquetes A («Denuncias Ambientales») y B (fase 0, trece conflictos decididos; ver `docs/09-trazabilidad.md`).

- **Arquitectura** (C1): núcleo obligatorio + 25 módulos independientes con manifiesto; campos declarados por atributos HTML; validación en un solo `validaciones.config.js` compartido con el servidor.
- **Móvil primero**: CSS con `min-width` únicamente, tres puntos de corte en tokens, escala tipográfica fluida, áreas seguras, objetivos de 44 px; verificado en 320, 360, 390, 768, 1024, 1280 y 1920 px y en dos perfiles (teléfono táctil y escritorio).
- **Tipos de pregunta**: texto, correo, teléfono, numérico, texto largo, opciones (tarjetas, lista, Sí/No), «Otro» con especificación, combo cerrado o libre, select, casilla de declaración, condicional, fecha con «Hoy» y rangos, hora, CURP/RFC/folio con derivados, repetibles, interruptor, escala, cascadas alcaldía → colonia → CP, archivos con cámara, firma, duplicados y optimización, mapa con gestos y confirmación, chips de uso frecuente, solo lectura frente a deshabilitado.
- **Navegación y retroalimentación**: pasos con barra navegable, revisión, acuse, diálogo y confirmación, copiar y compartir, descarga, acordeón, pestañas, migas, progreso, paginación, ayuda desplegable, tabla (tarjetas en teléfono), cuatro avisos, pendiente visible, iconografía SVG propia.
- **Validaciones**: 13 formatos, 8 cruzadas (CURP↔fecha, rango, igual, edad, cp↔colonia…), momento acordado (C5), resumen con foco, servidor que revalida con esquema derivado del HTML, idempotencia.
- **Protección de datos**: `data-uso`, `data-finalidad`, `data-sensible` exigidos por `auditar-campos.mjs`; borrador sin sensibles ni archivos; EXIF desactivado por omisión (C6); chips sólo locales.
- **Herramientas**: construcción (iconos, manifiesto, dist, esquemas, catálogo, artefacto, ZIP), auditor de CSS A01–A16, contraste, campos, bibliotecas, generador de reglas, verificación única, capturas.
- **Guía visual interactiva**: árbol de decisión con etiquetas para pegar, fundamentos leídos de la hoja real, fichas vivas con HTML para copiar, probador de validaciones, pares «sí y no», cuatro formularios de ejemplo con selector de ancho y vista lado a lado; publicada también como artefacto autocontenido.
- **Reglas**: 81 reglas FRM-01 a FRM-81 con nivel BASE / RECOMENDADO / OPCIONAL y origen trazado (A, B, encargo).

Corregido durante la construcción (defectos que habrían llegado a los proyectos): módulos de ámbito documento que duplicaban escuchas con dos formularios en la página (doble descarga); `display` de módulos que pisaba `[hidden]`; `aria-expanded` en radios; franja de entorno fuera de landmark; enlaces del resumen de errores por debajo de 24 px; validación cruzada que no se disparaba al salir hacia el botón «Hoy»; «Otro» que perdía su sugerencia al limpiar; mapa iniciado oculto sin recentrar; cascada que perdía los hijos al restaurar el borrador.

Pendiente para 1.1: ver `docs/09-trazabilidad.md`, sección 3.
