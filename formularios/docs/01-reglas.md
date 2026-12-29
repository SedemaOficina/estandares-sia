# 01 · Reglas del estándar de formularios del SIA

> Este documento se **genera** de `reglas/reglas.json` (`node herramientas/generar-reglas.mjs`). No se edita a mano: se corrige la regla en el JSON y se vuelve a generar.

El estándar tiene **93 reglas** con numeración corrida FRM-NN (decisión C13). Por nivel de exigencia: **57 BASE** (obligatorias en todo formulario), **23 RECOMENDADAS** (se cumplen salvo justificación escrita) y **13 OPCIONALES** (aplican si el formulario usa la pieza). Por origen: 58 son decisiones heredadas de los paquetes A (Denuncias Ambientales) o B, 23 las fija el encargo del estándar genérico y 12 son mejores prácticas adicionales.

**Cómo leer cada regla.** *Regla*: qué se hace. *Por qué*: el daño que evita. *Nivel*: BASE, RECOMENDADO u OPCIONAL (quien programa elige los módulos, no el nivel). *Origen*: `A FRM-xx` regla del paquete A; `B FRM-XXX-xx` regla del paquete B; `Cn` conflicto decidido en la fase 0 (ver `docs/09-trazabilidad.md`); `encargo n` sección del encargo; `norma n` norma de construcción de sistemas. *Verificación*: la prueba, herramienta o revisión que la comprueba.

## Índice

1. [Estructura y flujo](#1-estructura-y-flujo) · FRM-01 a FRM-08
2. [Campos y etiquetas](#2-campos-y-etiquetas) · FRM-09 a FRM-15, FRM-88, FRM-92
3. [Tipos de pregunta](#3-tipos-de-pregunta) · FRM-16 a FRM-25, FRM-91, FRM-93
4. [Validación y errores](#4-validación-y-errores) · FRM-26 a FRM-33
5. [Acciones y retroalimentación](#5-acciones-y-retroalimentación) · FRM-34 a FRM-41, FRM-82 a FRM-84, FRM-89 a FRM-90
6. [Borrador y envío](#6-borrador-y-envío) · FRM-42 a FRM-45
7. [Ubicación y domicilio](#7-ubicación-y-domicilio) · FRM-46 a FRM-50
8. [Archivos y evidencia](#8-archivos-y-evidencia) · FRM-51 a FRM-54
9. [Datos personales y protección contra el abuso](#9-datos-personales-y-protección-contra-el-abuso) · FRM-55 a FRM-59
10. [Móvil y escritorio](#10-móvil-y-escritorio) · FRM-60 a FRM-65, FRM-85, FRM-87
11. [Hojas de estilo y código](#11-hojas-de-estilo-y-código) · FRM-66 a FRM-72
12. [Textos y pendientes visibles](#12-textos-y-pendientes-visibles) · FRM-73 a FRM-76, FRM-86
13. [Bibliotecas, tipografías y verificación](#13-bibliotecas-tipografías-y-verificación) · FRM-77 a FRM-81

## Resumen por nivel

- **BASE**: FRM-07, FRM-08, FRM-09, FRM-10, FRM-11, FRM-12, FRM-13, FRM-14, FRM-15, FRM-16, FRM-17, FRM-26, FRM-27, FRM-28, FRM-29, FRM-30, FRM-32, FRM-33, FRM-34, FRM-35, FRM-36, FRM-37, FRM-39, FRM-40, FRM-44, FRM-45, FRM-48, FRM-51, FRM-54, FRM-55, FRM-56, FRM-59, FRM-60, FRM-61, FRM-62, FRM-63, FRM-64, FRM-65, FRM-66, FRM-67, FRM-68, FRM-69, FRM-70, FRM-71, FRM-72, FRM-73, FRM-74, FRM-75, FRM-76, FRM-77, FRM-78, FRM-79, FRM-80, FRM-81, FRM-84, FRM-87, FRM-88
- **RECOMENDADO**: FRM-01, FRM-02, FRM-03, FRM-04, FRM-05, FRM-06, FRM-18, FRM-19, FRM-20, FRM-31, FRM-38, FRM-41, FRM-42, FRM-43, FRM-46, FRM-52, FRM-53, FRM-58, FRM-82, FRM-85, FRM-86, FRM-89, FRM-90
- **OPCIONAL**: FRM-21, FRM-22, FRM-23, FRM-24, FRM-25, FRM-47, FRM-49, FRM-50, FRM-57, FRM-83, FRM-91, FRM-92, FRM-93

## 1. Estructura y flujo

### FRM-01 · Un formulario de más de una pantalla se divide en pasos

**Regla.** Todo formulario con más de una pantalla de preguntas se organiza en pasos con título propio (módulo «pasos»), barra de avance visible y un bloque de acciones por paso. Un formulario corto va en una sola página con la plantilla una-pagina.html.

**Por qué.** Una pantalla con todo junto se abandona; el avance visible dice cuánto falta y dónde se está.

**Nivel.** RECOMENDADO · **Origen.** A FRM-01; B FRM-EST-01 · *decisión heredada*

**Verificación.** 01-por-pasos.prueba.mjs: recorrido completo; manifiesto nivel RECOMENDADO

### FRM-02 · La barra de pasos es navegable y exige lo mismo que «Continuar»

**Regla.** Cada paso de la barra es un botón. Avanzar desde la barra valida los pasos intermedios y se detiene en el primero con errores; retroceder siempre se permite y no valida. Los pasos futuros quedan habilitados para que el teclado pueda inspeccionarlos. Cada paso dice su estado con icono y palabra, además del color: hecho (círculo verde con palomita, «Hecho»), en curso (número dentro de un anillo verde, «En curso»), pendiente (número en círculo gris, «Pendiente») y con error (icono rojo, «Con errores»); la línea se pinta de verde al salir de un paso hecho. «Atrás» y «Adelante» del navegador (y el gesto de Android) recorren los pasos: cada paso que se abre deja una entrada en el historial, con la misma dirección; «Adelante» exige lo mismo que «Continuar». Con el acuse a la vista, «Atrás» sale de la página. Mientras se envía no se cambia de paso: «Atrás» y la barra quedan con aria-disabled.

**Por qué.** Dos caminos para avanzar con reglas distintas producen envíos incompletos; deshabilitar pasos esconde el recorrido al teclado. El avance se entiende de un vistazo y sin depender del color.

**Nivel.** RECOMENDADO · **Origen.** A FRM-02; B FRM-EST-02; C8; decisión de la Secretaría, 25 dic 2026: estilo de los pasos del SIGO (P253) · *decisión heredada*

**Verificación.** 01-por-pasos.prueba.mjs: «la barra permite inspeccionar pasos futuros…»; 08: «Atrás» del navegador regresa un paso (C4-05); envío lento y «Atrás» (C4-11); 07: estilo y estados de los pasos (P253)

### FRM-03 · Al abrir un paso, el foco va a su título y se anuncia

**Regla.** Al cambiar de paso el foco se coloca en el título (h2.titulo-paso con tabindex -1) y la región viva anuncia «Paso X de N · Título». Los demás momentos en que se mueve el foco están en FRM-40.

**Por qué.** Sin foco, quien usa lector de pantalla queda donde estaba y no sabe que la página cambió.

**Nivel.** RECOMENDADO · **Origen.** A FRM-05; B FRM-EST-01; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos.prueba.mjs: «el foco va al título del paso»

### FRM-04 · La barra de avance no se apaga en teléfono ni tapa lo enfocado

**Regla.** En pantalla angosta la barra conserva los círculos y muestra «Paso X de N · Título» en lugar de las etiquetas. Si la barra es fija, el documento declara scroll-padding-top con su alto para que ningún campo enfocado quede debajo. El alto que se reserva es el real de la barra (lo mide el módulo de pasos: crece con el recordatorio y con el zoom). Con menos de 500 px de alto (teléfono acostado, zoom al 400 %) la barra deja de ser fija.

**Por qué.** Quitar la barra en el teléfono quita la orientación justo donde más falta; una barra fija que tapa el campo enfocado hace invisible el error.

**Nivel.** RECOMENDADO · **Origen.** A FRM-03; A FRM-04 · *decisión heredada*

**Verificación.** 03-anchos.prueba.mjs: 320, 360 y 390 px; base.css html{scroll-padding-top}; 08: barra fija en pantalla baja (B4-03)

### FRM-05 · Una pantalla de revisión antes de enviar, con «Editar» que aterriza en el campo

**Regla.** Los formularios por pasos muestran todo lo capturado agrupado por paso antes de enviar (módulo «revision»). Cada bloque va abierto, con su título y un solo «Editar», que abre el paso y enfoca su primer campo: un «Editar» por dato llenaba el teléfono de botones iguales. En cada dato, el rótulo va en gris y peso normal, sin fondo, y el dato destaca, como en toda lista de rótulo y dato (la tabla del teléfono, el acuse). La revisión dice lo mismo que se envía: un punto del mapa que falta confirmar se ve como «sin confirmar: no se envía». El título de cada bloque va en guinda sobre una franja guinda claro, para distinguirse de los datos.

**Por qué.** Revisar antes de enviar evita envíos equivocados y repeticiones; «Editar» que sólo cambia de paso obliga a buscar el campo.

**Nivel.** RECOMENDADO · **Origen.** A FRM-08; P72 (proyecto de acreditaciones, 17 oct 2026); P147 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026; P238 (proyecto de acreditaciones, 21 dic 2026) · *decisión heredada*

**Verificación.** 01-por-pasos.prueba.mjs: «Editar» aterriza en el campo; 07: rótulo de la revisión (P147); 08: punto sin confirmar en la revisión (F2-02); 08: un «Editar» por bloque (C3-01); 07: franja del título (P238)

### FRM-06 · Un acuse con folio al terminar

**Regla.** Todo envío exitoso termina en una pantalla de acuse (módulo «acuse») con folio copiable, fecha, qué sigue como secuencia numerada (FRM-84), si existe, descarga del comprobante, y una acción principal para seguir (volver al inicio o la siguiente tarea). La tarjeta del acuse conserva su relleno lateral: en teléfono los botones no quedan pegados a la orilla. El foco va al título del acuse y se anuncia. La fecha y la hora de recepción se escriben en la zona de la Ciudad y en 24 horas («17 de octubre de 2026 a las 23:27»); con fechas.horas24 = false, en 12 horas con a. m. y p. m. El folio y la fecha (no los datos de la persona) se guardan en el dispositivo: si la persona recarga la página, vuelve a ver su acuse durante acuse.horasVisible (24 horas), y «Llenar otra solicitud» ([data-acuse-nuevo]) lo olvida y abre el formulario vacío. Mientras se ve el acuse o la pantalla de límite, la barra de pasos, la franja del borrador y el aviso de guardado no se ven. Si la respuesta no trae folio, el acuse lo dice con palabras; si no trae fecha válida, usa la hora en que llegó. «Compartir» lleva el folio y la fecha (data-compartir-texto puede traer {folio} y {fecha}), no la dirección del formulario.

**Por qué.** Sin acuse la persona no sabe si terminó; sin folio no puede dar seguimiento.

**Nivel.** RECOMENDADO · **Origen.** A FRM-09; B FRM-EST-03; P72 (proyecto de acreditaciones, 17 oct 2026); P128 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos.prueba.mjs: acuse y copiar; 02-una-pagina.prueba.mjs; 07: relleno y acción del acuse; 07: fecha en 24 horas (P128); 08: el acuse sobrevive a una recarga (C4-07); 08: compartir el folio (C2-01)

### FRM-07 · La pregunta condicional existe sólo mientras aplica

**Regla.** Un bloque con data-si="campo=valor|valor2" (en cualquier elemento: div, section, article, fieldset…) se muestra sólo si la respuesta coincide; dentro de otro bloque condicional, exige las dos. Mientras está oculto no se valida ni viaja en el envío; lo escrito se conserva en la página por si la persona vuelve a cambiar de opinión, sin preguntarle nada, pero no se guarda en el borrador del dispositivo: si la página se cierra, no vuelve. Cada formulario se prueba con comprobar-formulario.mjs, que escribe en lo escondido y confirma que no se envía ni se guarda. El servidor descarta con señal lo que llegue de un bloque cuya condición no se cumple. El esquema del servidor lee la condición de todos los elementos que rodean al campo, no sólo de los div. Oculto quiere decir que no se ve: ningún estilo del renglón (.fila) le gana al atributo hidden (decisión C9).

**Por qué.** Validar lo oculto bloquea sin motivo visible; borrar lo escrito castiga explorar; aceptar en el servidor lo que no se pidió es una puerta.

**Nivel.** BASE · **Origen.** A FRM-11; B FRM-EST-05; P38 (proyecto de acreditaciones, 15 oct 2026); P81 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 19 oct 2026; P255 (SIGO, 25 dic 2026), decisión de la Secretaría · *decisión heredada*

**Verificación.** 01-por-pasos: contacto condicional; 06-servidor: condiciones anidadas y en cualquier elemento; 07: condiciones encadenadas; 08: campo oculto dentro de un renglón (B1-01); 07: lo escondido no va al envío ni al borrador (P255); comprobar-formulario.mjs, para el formulario de un proyecto

### FRM-08 · Enlace de salto al contenido y una sola jerarquía de encabezados

**Regla.** La primera pieza enfocable de la página es «Ir al contenido». Los encabezados siguen la jerarquía de seis niveles del estándar (página, paso, bloque, pregunta, texto y ayuda, rótulo) sin saltos.

**Por qué.** Sin salto, el teclado recorre la cabecera en cada paso; sin jerarquía, el lector de pantalla no puede navegar por títulos.

**Nivel.** BASE · **Origen.** B FRM-EST-06; A FRM-91; B FRM-STY-04 · *decisión heredada*

**Verificación.** 05-accesibilidad.prueba.mjs (axe heading-order, bypass); guía: jerarquía

## 2. Campos y etiquetas

### FRM-09 · Cada control tiene su etiqueta visible y asociada

**Regla.** Toda entrada lleva label[for] o legend visible. El placeholder nunca sustituye a la etiqueta; la ayuda va en un párrafo propio antes del control, enlazado con aria-describedby. Si la misma ayuda vale para todos los campos de una sección (nombre y apellidos), va una sola vez bajo su título como ayuda de bloque (.ayuda-bloque), que el núcleo enlaza a cada campo; la ayuda de cada campo queda para lo propio de él.

**Por qué.** Un texto encima no es etiqueta; el placeholder desaparece al escribir y el lector no siempre lo lee. La misma ayuda repetida en cada campo se lee varias veces y descuadra las columnas.

**Nivel.** BASE · **Origen.** A FRM-20; B FRM-CMP-01; S2-1 (proyecto de acreditaciones, 16 oct 2026) · *decisión heredada*

**Verificación.** 05-accesibilidad.prueba.mjs (axe label); auditar-campos D6; guía: sí y no

### FRM-10 · Lo obligatorio se marca con asterisco guinda y con la palabra

**Regla.** Los campos obligatorios llevan un asterisco guinda (--guinda) con aria-hidden y la palabra «(obligatorio)» sólo para lectores de pantalla; la leyenda «Los campos con * son obligatorios» aparece una vez por pantalla. Los opcionales no se marcan. Por lo mismo, ninguna etiqueta dice «(opcional)».

**Por qué.** El asterisco va en guinda, el color de la identidad, y no en rojo, que se confundiría con un error. El guinda se distingue de un error porque el error lleva icono, la palabra «Error» y borde rojo grueso, y el asterisco nunca va solo: va con la leyenda y con «(obligatorio)» para el lector de pantalla, que sin la palabra no lo sabe.

**Nivel.** BASE · **Origen.** A FRM-30; B FRM-CMP-02; C2 (revisada por la Secretaría, 14 oct 2026); decisión de la Secretaría, 14 oct 2026: asterisco guinda (C2 revisada; antes gris); auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** nucleo.css .marca-oblig; guía: el campo; 08: asterisco que el lector no oye, la palabra para el lector, una leyenda por pantalla y ningún «(opcional)» (A1-12)

### FRM-11 · Cada campo se declara con atributos y la validación vive en un solo archivo

**Regla.** El HTML declara cada campo con data-campo, data-formato, required o data-requerido, data-si, data-uso, data-finalidad, data-sensible y las cruzadas. Los patrones, límites y mensajes viven únicamente en validaciones.config.js; los ajustes por formulario, en FORMKIT_CONFIG. Todos los mensajes, también los de cada formato y cada cruzada, viven en mensajes: un formulario los cambia en FORMKIT_CONFIG.mensajes (por ejemplo, a usted) y el servidor en validaPayload(…, { mensajes }).

**Por qué.** Un catálogo paralelo al HTML se desincroniza y acopla (A); mensajes y patrones dispersos en el código incumplen «cero valores fijos» (B). La fusión toma lo mejor de ambos.

**Nivel.** BASE · **Origen.** A FRM-28; B FRM-CMP-10; C1; P95 (proyecto de acreditaciones, 17 oct 2026) · *decisión heredada*

**Verificación.** 04-modulos.prueba.mjs: esquema derivado del HTML coincide con el navegador

### FRM-12 · Cada campo declara autocompletado y el teclado que corresponde

**Regla.** Los datos de identidad, contacto y domicilio de quien llena llevan el autocomplete que corresponde (given-name, email, tel-national, postal-code, street-address…); los datos de terceros llevan autocomplete="off" con el motivo en un comentario. El teclado del teléfono se elige con inputmode y type; el núcleo pone enterkeyhint («siguiente») en cada campo.

**Por qué.** El autocompletado del dispositivo ahorra tecleo y errores; en datos de terceros rellenaría con los datos de quien captura.

**Nivel.** BASE · **Origen.** A FRM-23; B FRM-CMP-04; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** herramientas/auditar-campos.mjs D2 y D4

### FRM-13 · Un dato, un campo; dónde va cada campo lo decide quien arma

**Regla.** Lo que se usa por separado se pide por separado (nombre y apellidos; calle y número; manzana y lote). El estándar da cada campo completo (etiqueta, ayuda, control y error); cómo se acomodan en la página (cuántas columnas, qué campos comparten renglón, el orden de los bloques, el ancho) lo decide quien arma el formulario (decisión de la Secretaría, 27 oct 2026). Para poner campos lado a lado están .fila (dos), .fila-3 (tres) y .fila-2-1 (el primero al doble), para cualquier grupo de campos: en escritorio alinean los controles con subcuadrícula aunque una etiqueta ocupe dos líneas, y en teléfono se apilan solos. Dos cosas no son de diseño sino de accesibilidad y valen en cualquier acomodación: a 320 px de ancho la página no se desplaza a los lados, y el orden en que se ven los campos es el mismo en que se leen y se recorren con el teclado (sin order, sin filas o columnas invertidas, sin tabindex positivo).

**Por qué.** Un dato compuesto no se puede validar ni consultar. La acomodación depende de cada formulario y de quien lo diseña: fijarla en el estándar dejaba todos los formularios en una sola columna. Lo que protege a la persona sí es fijo: quien usa lupa o un teléfono angosto no puede leer moviéndose a los lados (WCAG 1.4.10), y si el orden visual no es el del teclado y el lector de pantalla, quien los usa salta de un lado a otro sin saber dónde está (WCAG 1.3.2 y 2.4.3).

**Nivel.** BASE · **Origen.** A FRM-22; A FRM-32; S2-3 (proyecto de acreditaciones, 16 oct 2026); Decisión de la Secretaría (27 oct 2026): la acomodación de la página es de quien arma · *decisión heredada*

**Verificación.** base.css .fila (subgrid); prueba de anchos (320 px sin desplazamiento lateral); comprobar-formulario.mjs (anchos y orden visual igual al del teclado); guía: núcleo «Acomodar los campos en la página»

### FRM-14 · Solo lectura no es deshabilitado

**Regla.** Un dato que la persona debe ver y copiar va readonly (borde discontinuo, se envía, copiable con data-copiable). Deshabilitado (disabled) es sólo para lo que no aplica todavía: no se envía y el teclado lo salta.

**Por qué.** Deshabilitar un folio que hay que copiar lo vuelve inalcanzable; marcar readonly lo que no aplica lo envía.

**Nivel.** BASE · **Origen.** encargo 5.2 · *decisión del encargo*

**Verificación.** guía: sí y no; 02-una-pagina: derivados copiables

### FRM-15 · Texto largo con contador y mínimo legible, que crece solo

**Regla.** El texto libre lleva maxlength visible como contador y, cuando se exige una descripción, minlength y data-legible: se rechaza el tecleo al azar por forma, nunca por ortografía. El contador cuenta lo mismo que el mensaje de error: sin los espacios repetidos ni los de los extremos. El campo crece solo con lo escrito, sin barra de desplazamiento (field-sizing: content, con respaldo en el núcleo), hasta el 60 % del alto de la pantalla; solo pasado ese tope aparece el desplazamiento.

**Por qué.** Sin contador se corta sin aviso; validar el sentido castiga a quien escribe distinto. Una caja de tres renglones con barra obliga a leer lo escrito por partes y esconde lo que se capturó.

**Nivel.** BASE · **Origen.** A FRM-35; B FRM-CMP-08; B FRM-VAL-06; decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *decisión heredada*

**Verificación.** 01-por-pasos: validación en el momento acordado; 08: contador y mensaje (C5-09); 07: crece sin barra hasta el tope (1.8)

### FRM-88 · Lo elegido o escrito nunca se corta: el campo que no cabe se ensancha

**Regla.** Un campo de una línea que comparte renglón (.fila, .fila-3, .fila-2-1) y cuyo texto ya no cabe se ensancha al renglón completo (data-ancho-completo) y lleva el texto completo en title, para verlo al pasar el puntero. Se mide al cambiar el valor, no mientras se escribe, y vuelve a su columna si el texto ya cabe. Un campo oculto (plegable cerrado, pregunta condicional) no se mide: se mide al verse (1.9.2). Un renglón con fecha u hora pone sus campos lado a lado sólo si a cada uno le cabe su control con «Hoy» o «Ahora», y el botón baja de renglón cuando no cabe junto al control: se decide por el espacio del formulario, no por el ancho de la ventana, porque con un visor abierto o dentro de un recuadro el formulario mide menos que la pantalla (1.9.3).

**Por qué.** Una opción larga cortada («Dirección General de Zonas Urb…») obliga a abrir la lista para saber qué se eligió, y en una revisión rápida se confunde con otra.

**Nivel.** BASE · **Origen.** decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna; SIGO, 22 dic 2026: la calculadora de término plegada salía en dos renglones; P235 (SIGO, 23 dic 2026): «Ahora» se salía de su recuadro con el PDF abierto · *mejor práctica adicional*

**Verificación.** 07: una opción larga ensancha su campo y lleva title; una corta lo devuelve (1.8); un renglón dentro de un plegable cerrado no se ensancha al abrirse (1.9.2, P222); 07: renglón de fecha y hora en un formulario angosto dentro de una ventana ancha (P235)

### FRM-92 · Lo que llena el sistema se ve como sugerencia hasta que la persona lo revisa

**Regla.** Un dato que el sistema infiere y deja puesto (el área según el tema, el cargo con que firmó la misma persona antes, un plazo) se marca con el módulo «sugerencia»: control en azul con contorno punteado y, debajo, «Sugerencia: revísala.» con el motivo, enlazado al control para el lector de pantalla. No se marca sólo con color. La marca se quita en cuanto la persona cambia el dato; acomodar espacios o mayúsculas no cuenta. Lo que el sistema no sabe con certeza no se llena: si hay dos opciones posibles, se dicen, no se elige una.

**Por qué.** Un dato llenado por el sistema se veía igual que uno escrito por la persona y se enviaba sin revisar; el error del sistema quedaba como si alguien lo hubiera capturado.

**Nivel.** OPCIONAL · **Origen.** P236 (SIGO, 23 dic 2026): área, cargo y plazo sugeridos que se enviaban sin revisar · *mejor práctica adicional*

**Verificación.** 07: data-sugerencia y FormKit.sugiere marcan con palabra, motivo y contorno, sin desalinear el renglón, y la marca se quita al cambiar el dato (P236)

## 3. Tipos de pregunta

### FRM-16 · Las opciones son controles nativos; una sola respuesta va en lista

**Regla.** Opción única y múltiple se construyen con input radio o checkbox dentro de label, agrupados en fieldset con legend. La tarjeta seleccionable y la variante corta Sí/No son el mismo control con otra piel: lo elegido se marca con fondo, sombra interior y palomita, nunca sólo con color. Para una sola respuesta, la forma por omisión es la lista (.opciones-lista): una opción por renglón y el círculo visible, también en escritorio; la opción deshabilitada se ve atenuada. Dos o tres opciones cortas sin descripción (Sí/No) van en línea (.opciones-lista.opciones-en-linea): una columna por opción desde tableta y una por renglón en teléfono; con descripción, una por renglón.

**Por qué.** Un div con onclick no recibe foco ni se anuncia; marcar sólo con color excluye a quien no lo distingue. Un Sí/No apilado a todo lo ancho ocupa dos renglones sin decir más.

**Nivel.** BASE · **Origen.** A FRM-26; B FRM-CMP-05; B FRM-CMP-06; C3; P56 (proyecto de acreditaciones, 15 oct 2026); S2-2 (proyecto de acreditaciones, 16 oct 2026) · *decisión heredada*

**Verificación.** 07: Sí/No en línea; guía: opciones; 05-accesibilidad; manifiesto «opciones»

### FRM-17 · Sí/No ocupa el alto táctil según el puntero, no según el ancho

**Regla.** La opción corta mide --alto-opcion con ratón y sube a --alto-control con pointer:coarse. Nunca se premarca.

**Por qué.** El dedo necesita 44 px aunque la pantalla sea ancha; el ratón no necesita botones enormes.

**Nivel.** BASE · **Origen.** A FRM-27 · *decisión heredada*

**Verificación.** 03-anchos.prueba.mjs: objetivos táctiles ≥ 44 px

### FRM-18 · «Otro» es un componente, con especificación o simple

**Regla.** Cuando la lista puede no cubrir el caso, la opción «Otro» va al final; con data-otro-de el campo de especificación aparece sólo al elegirla, es obligatorio mientras exista, rechaza repetir una opción de la lista y conserva lo escrito. Cuando el detalle no aporta, «Otro» es una opción más.

**Por qué.** Sin «Otro» la persona miente o abandona; una especificación que no se exige produce «otro» vacíos.

**Nivel.** RECOMENDADO · **Origen.** encargo 5.2 · *decisión del encargo*

**Verificación.** 04-modulos.prueba.mjs: «Otro»

### FRM-19 · La lista desplegable con búsqueda es cerrada por omisión

**Regla.** El combo (módulo «combo») filtra desde la primera letra, se opera con flechas, Enter y Escape, y sólo acepta valores del catálogo. Con data-libre acepta lo escrito. Se usa a partir de 8 opciones; con menos, radios o select nativo. La lista se abre sólo cuando la persona escribe en el campo: si la página lo llena (al retomar un borrador), no se abre ni anuncia. En una lista cerrada viaja el nombre como está en el catálogo («Coyoacán», aunque se escriba «coyoacan»; al salir del campo ya se ve así) y, si el catálogo trae una clave propia ({nombre, valor}), también ésta en payload.claves; el servidor hace lo mismo y la devuelve en claves. Si el catálogo de una lista cerrada no carga, la lista acepta lo escrito, lo dice con un aviso a la vista («La lista no cargó…») y el envío lo señala en meta.sin_catalogo; el servidor lo acepta con una señal para revisarlo. Una lista dentro de una fila agregada funciona igual, aunque su nombre lleve puntos. Si la opción lleva un detalle (cargo, institución) que no cabe junto al nombre, el detalle baja al renglón siguiente: el nombre siempre se lee completo.

**Por qué.** Un valor libre en un campo de catálogo rompe la consulta; un select de 40 opciones es intransitable en el teléfono.

**Nivel.** RECOMENDADO · **Origen.** A FRM-24; A FRM-25; B FRM-CMP-03; C4; P99 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 19 oct 2026; P256 (SIGO, 25 dic 2026), pedido de la Secretaría · *decisión heredada*

**Verificación.** 04-modulos.prueba.mjs: combo; 08: nombre oficial y clave del catálogo (A1-10); 08: lista sin catálogo (B5-02) y en filas agregadas (F2-09); 07: detalle largo (P256)

### FRM-20 · Fechas con «Hoy», horas con «Ahora», rangos con atajos, sin fechas imposibles y edad calculada

**Regla.** Los campos de fecha son type=date con botón «Hoy» (módulo «fecha»); los de hora, «Ahora». La fecha de nacimiento no usa calendario: se escribe día/mes/año (formato «fecha-dma», 23/07/1985), la escritura se acomoda sola y la cruza con la CURP curp-fecha (o curp-fecha-dma). Un rango declara data-rango y atajos; la fecha final anterior a la inicial es una validación cruzada. data-no-futura rechaza fechas posteriores a hoy, que el servidor resuelve con su propio reloj. La edad no se escribe: se calcula de la fecha de nacimiento (escrita o tomada de la CURP) en un campo de solo lectura (data-deriva="edad=…"), o se pide en rangos sin huecos ni encimados cuando basta el grupo de edad. En una fecha día/mes/año, «Hoy» escribe la fecha en día/mes/año, y una fecha AAAA-MM-DD completa (pegada o del autocompletado) se pasa a día/mes/año. La edad mínima o máxima (cruzada edad) y el periodo (rango-fechas) se revisan igual con fechas día/mes/año. «Hoy» y el límite «no futura» se calculan al momento, no al abrir la página: después de medianoche, «Hoy» es el día nuevo. Cuando la hora se elige de una lista (citas, turnos de atención), es un <select data-hora-cada="15" data-hora-desde data-hora-hasta> que llena el módulo, no una lista escrita a mano: «Ahora» elige la hora más cercana y, fuera del horario de la lista, lo dice en vez de elegir un extremo; el servidor admite las mismas horas (1.9.3).

**Por qué.** Escribir la fecha de hoy es el caso más frecuente; un rango invertido o una fecha futura de nacimiento son errores silenciosos; una edad escrita junto a la fecha puede contradecirla. El calendario obliga a recorrer décadas para llegar a una fecha de nacimiento, y en México nadie la escribe como AAAA-MM-DD.

**Nivel.** RECOMENDADO · **Origen.** encargo 5.2; A FRM-29; edad calculada o en rangos (la Secretaría, 14 oct 2026); P70 (proyecto de acreditaciones, 16 oct 2026); auditoría del estándar, 19 oct 2026; P237 (SIGO, 23 dic 2026) · *decisión del encargo*

**Verificación.** 02-una-pagina: rango y atajos; 06-servidor: max «hoy»; 06 y 07: fecha día/mes/año; 08: edad y periodo con fecha día/mes/año (A1-01), «Hoy» y fecha pegada (E3-06); 08: «Hoy» después de medianoche (E3-08); 07: hora de una lista cada 15 minutos y «Ahora» (P237)

### FRM-21 · CURP de 18 caracteres con derivados en solo lectura y cruzada con la fecha de nacimiento y con el nombre

**Regla.** La CURP se normaliza a mayúsculas, exige 18 caracteres, estructura, fecha real, entidad y dígito verificador (estructura a confirmar con RENAPO: [Fuente: __]). De ella se derivan fecha de nacimiento y sexo a campos de solo lectura (data-deriva). Si además se pide la fecha, debe coincidir (cruzada curp-fecha, bloqueante por omisión). Si se piden nombre y apellidos, las letras de la CURP deben corresponderles (cruzadas curp-nombre y curp-segundo-apellido; sin segundo apellido, la CURP lleva X en las posiciones 3 y 15). Estas cruzadas comprueban que los datos sean coherentes entre sí, no que la CURP exista ni que sea de quien la escribe. La fecha de nacimiento que sale de la CURP declara la cruzada curp-fecha y la edad que sale de esa fecha, edad-calculada: el servidor no acepta una fecha ni una edad que no correspondan.

**Por qué.** Pedir lo que la CURP ya contiene es doble captura y doble error; una CURP de 17 caracteres pasa desapercibida sin regla; sin la cruzada con el nombre se acepta la CURP de otra persona nacida el mismo día.

**Nivel.** OPCIONAL · **Origen.** encargo 5.5; P43 (proyecto de acreditaciones, 15 oct 2026); auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** 04-modulos.prueba.mjs: CURP (18, estructura, fecha, entidad, dígito) y cruzada; 06 y 07: CURP contra nombre y apellidos; 08: nacimiento y edad incoherentes con la CURP (A1-08)

### FRM-22 · Grupos repetibles con mínimo, máximo y confirmación para quitar

**Regla.** «Agregar otro» (módulo «repetibles») clona una plantilla con índice, enfoca el primer campo de la fila nueva, respeta data-min y data-max (el botón se marca con aria-disabled, no desaparece) y pide confirmación antes de quitar una fila con contenido. El número de una fila no se reutiliza: si se quita una fila de en medio, la siguiente que se agrega lleva un número nuevo, así ninguna fila repite nombre ni id y todas viajan en el envío. El borrador guarda qué filas había y las rehace al recuperarlo, con todos sus valores (también Sí/No y casillas), sin pasar del máximo.

**Por qué.** Sin límite se capturan listas infinitas; sin confirmación se pierde lo escrito con un toque.

**Nivel.** OPCIONAL · **Origen.** encargo 5.2; auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** 02-una-pagina: repetibles; 04-modulos; 08: quitar una fila de en medio y agregar otra (E3-01), borrador con más filas que el máximo (E3-02)

### FRM-23 · Interruptor sólo para ajustes de efecto inmediato; escala sobre radios

**Regla.** El interruptor (role=switch, módulo «toggle») se usa para preferencias que aplican al momento, con texto de estado; nunca para preguntas del formulario. La escala (módulo «escala») es un grupo de radios con extremos nombrados.

**Por qué.** Un interruptor en una pregunta no dice qué se envía; una escala con botones sueltos no se opera con flechas.

**Nivel.** OPCIONAL · **Origen.** encargo 5.2 · *decisión del encargo*

**Verificación.** 02-una-pagina: interruptor y escala; manifiesto

### FRM-24 · Pestañas, acordeón, migas, progreso, paginación, ayuda desplegable, tabla y visor de documentos son módulos con teclado completo

**Regla.** Cada componente de navegación o consulta se copia sólo si el formulario lo usa: pestañas con flechas, Home y End; acordeón con details; migas con aria-current; progreso con progress; paginación que conserva filtros y lleva el foco a la lista; ayuda desplegable que se abre con clic y teclado y cierra con Escape, y que nunca repite la ayuda visible del campo (si la ayuda visible basta, no hay icono); tabla ordenable con aria-sort y acciones por fila con nombre completo, que se inicia sola también sin formulario, vuelve a leer sus encabezados cuando la página avisa con formkit:tabla, en teléfono se vuelve tarjetas con rótulo y valor en dos columnas fijas (el rótulo gris de peso normal y el dato que destaca, como en toda lista de rótulo y dato) y en computadora lleva la línea de cada fila bajo todas sus columnas, con el contenido centrado en vertical, sin partir botones, folios (.mono) ni etiquetas, y con la columna de acciones al ancho de sus botones; al filtrar con [hidden], la fila oculta no se ve y el rayado cuenta sólo las visibles, y la columna cuyo encabezado es sólo para lector de pantalla no muestra rótulo en teléfono; visor de documentos que muestra todas las hojas del PDF con un solo contador «Hoja n de total», en su barra, acercar y girar (el botón de girar una hoja va arriba de ella, sin tapar el documento), fijo junto a lo que se revisa en computadora y a pantalla completa en teléfono (Escape cierra y el foco vuelve al botón), con pdf.js del propio servidor, que se busca junto a la copia del estándar o en la ruta que diga la configuración. Una imagen que no carga en el visor se dice como un PDF que no carga, y abrir varios PDF no deja vivos sus hilos. La tabla dice «No hay resultados» también cuando un filtro oculta todas las filas; el progreso sin valor dice «Cargando…», no el porcentaje anterior; «(se abre en otra pestaña)» se dice una vez aunque haya dos formularios; la ayuda desplegable abre también en las filas agregadas. La tabla ordena las palabras como en español (Álvarez y Ñúñez en su lugar), las fechas día/mes/año como fechas y las cantidades como números, y al repintar (otra página, un filtro) pone las filas nuevas en el orden elegido. El menú «Ordenar por» (FRM-91) se suma al orden por columna. Sobre la cabecera guinda de la tabla el anillo de foco va en blanco (el azul daría 1.57:1). Lo elegido (la página actual, la pestaña abierta) va en azul, como las opciones elegidas. Si las pestañas no caben, el borde del lado que tiene más se desvanece. La zona de hojas del visor es una región con nombre.

**Por qué.** Un componente a medias (sólo ratón, sólo escritorio) excluye a una parte de las personas y obliga a rehacerlo después. Un icono que repite lo que ya se lee obliga a abrirlo para nada.

**Nivel.** OPCIONAL · **Origen.** encargo 5.1; encargo 5.4; S2-4 (proyecto de acreditaciones, 16 oct 2026); P66 (proyecto de acreditaciones, 16 oct 2026); P67 (proyecto de acreditaciones, 16 oct 2026); P96 (proyecto de acreditaciones, 17 oct 2026); P103 (proyecto de acreditaciones, 17 oct 2026); P104 (proyecto de acreditaciones, 17 oct 2026); P110 (proyecto de acreditaciones, 17 oct 2026); P145 (proyecto de acreditaciones, 18 oct 2026); P146 (proyecto de acreditaciones, 18 oct 2026); P147 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** 04-modulos.prueba.mjs: pestañas, paginación, tabla, ayuda; 03-anchos; auditar-campos D5; 07: tabla filtrada y visor; 07: tabla sin partir datos, contador del visor, rótulos (P145 a P147); 08: visor, tabla, progreso y descarga (B5-11, F2-12); 08: orden de la tabla y foco en su cabecera (F2-10, A6-01); pestañas que no caben (C2-06); 07: el botón de girar no tapa la hoja (P246) y el nombre se lee completo en un visor angosto (P247)

### FRM-25 · Chips de uso frecuente con historial del propio dispositivo o con una lista fija

**Regla.** Las sugerencias de uso frecuente (módulo «chips») se forman con lo que la persona ya escribió en ese dispositivo, viven en el almacén local y nunca viajan en el envío. Se prohíben en campos con data-finalidad o data-sensible. Una lista fija de respuestas frecuentes conocidas (data-chips-fijos, por ejemplo, los motivos para pedir que se corrija algo) no guarda nada y se admite en cualquier campo; en un texto largo, el chip agrega su texto al final para que la persona lo complete. Cada grupo de chips tiene un nombre distinto para el lector de pantalla, aunque los campos compartan etiqueta. Cada respuesta fija se ve completa: no se encoge en la fila (si no cabe, pasa completa al renglón siguiente) y al pasar el cursor sólo cambia su borde; el fondo azul es de la respuesta elegida. La fila de sugerencias no se rehace mientras la persona llena: va arriba del control, y crecer al salir del campo movía lo de abajo justo cuando la persona tocaba otra cosa (el toque caía en otro lugar); elegir una sugerencia la marca en su lugar y el foco se queda en ella. Se rehace al empezar otro registro (envío o vaciado) y al volver a abrir la página.

**Por qué.** Un historial compartido o enviado es una fuga de datos; sugerir datos personales los expone en pantallas ajenas.

**Nivel.** OPCIONAL · **Origen.** encargo 5.2; P65 (proyecto de acreditaciones, 16 oct 2026); P97 (proyecto de acreditaciones, 17 oct 2026); P135 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026 · *decisión del encargo*

**Verificación.** 04-modulos.prueba.mjs: chips; chips.js rechaza data-finalidad; 07: chips fijos; 07: motivos completos y cursor (P135); 08: sugerencias sin salto ni pérdida de foco (C2-02, B4-01)

### FRM-91 · Las tablas de consulta ofrecen «Ordenar por» con las vistas que se usan

**Regla.** Una tabla de consulta de registros ofrece, además del orden por columna, un menú «Ordenar por» (select data-tabla-ordenar) con las vistas que de verdad se usan: más antiguos, registrados recientemente, editados recientemente. Una vista puede ordenar por una columna o por un dato de la fila que no se muestra (data-atributo). La vista elegida se conserva al repintar, se anuncia, y ordenar desde un encabezado pone el menú en la vista que coincide o en blanco.

**Por qué.** La pregunta de todos los días es «qué entró hoy» o «qué se editó al último»; con solo el orden por columna, cada persona lo resolvía a su manera o no lo resolvía.

**Nivel.** OPCIONAL · **Origen.** decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *mejor práctica adicional*

**Verificación.** 07: el menú ordena por columna y por dato oculto, se conserva al repintar y se sincroniza con el encabezado (1.8)

### FRM-93 · En una lista larga de uso diario, las más usadas por la persona van arriba

**Regla.** Una lista de 8 o más opciones que la misma persona llena muchas veces puede mostrar arriba un grupo corto, «Las más usadas», con lo que más elige ella en ese campo (módulo «mas-usadas», data-mas-usadas). Debajo va la lista completa en su orden de siempre: las del grupo se repiten, no se mueven. Ninguna queda elegida. El uso es de la persona, no de todas, y lo da el sistema; el navegador no lo guarda ni lo envía. Al escribir en el combo salen sólo los resultados. No se usa con nombres, correos ni otros datos de personas, ni en formularios de la ciudadanía. Si además hay una sugerencia para este caso, la sugerencia manda: es del asunto, no de la costumbre.

**Por qué.** Quien turna veinte oficios al día elige casi siempre entre las mismas áreas y las buscaba cada vez en la lista completa. Reordenar la lista entera por uso tampoco sirve: cambia de lugar lo que la persona ya sabía encontrar.

**Nivel.** OPCIONAL · **Origen.** P251 (SIGO, 24 dic 2026), pedido de la Secretaría · *mejor práctica adicional*

**Verificación.** 07: el grupo sale en el combo, en un select y en una cascada, sin elegir nada ni cambiar el orden de la lista; no sale al escribir, en listas cortas ni sin uso (P251)

## 4. Validación y errores

### FRM-26 · El error aparece al salir del campo si se escribió algo; se recalcula al corregir; nunca en un campo intacto

**Regla.** La validación individual corre al salir del campo (blur) sólo si la persona escribió algo; una vez marcado, se recalcula en cada tecla y se limpia en cuanto el valor es válido. Salir de un campo sin tocarlo no produce error. Al continuar o enviar se validan todos.

**Por qué.** Regañar mientras se escribe interrumpe; no avisar hasta el final obliga a volver atrás; marcar lo intacto parece acusar.

**Nivel.** BASE · **Origen.** encargo 5.5; A FRM-36; B FRM-VAL-03; C5 · *decisión del encargo*

**Verificación.** 01-por-pasos.prueba.mjs: validación en el momento acordado

### FRM-27 · El mensaje dice qué campo y qué hacer, con ejemplo

**Regla.** Cada mensaje nombra la regla incumplida y cómo cumplirla («Escribe 10 dígitos, sin lada internacional. Ejemplo: 5512345678»). Nunca «Campo inválido». Los mensajes viven en validaciones.config.js, no en el HTML ni en el código de los módulos.

**Por qué.** «Campo inválido» obliga a adivinar; un mensaje en el HTML se repite distinto en cada formulario.

**Nivel.** BASE · **Origen.** A FRM-34; B FRM-VAL-04 · *decisión heredada*

**Verificación.** guía: probador y sí y no; 06-servidor: cada error trae mensaje

### FRM-28 · Resumen de errores al inicio, con foco y enlaces

**Regla.** Al continuar o enviar con errores aparece un resumen que recibe el foco (role=group, nombrado por su título; sin role=alert, que lo hacía leer dos veces) y enlaza a cada respuesta; cada enlace mide al menos 24 px. El resumen habla de respuestas, no de «campos» («Para continuar, revisa 2 respuestas.»). Si varias respuestas tienen la misma etiqueta, data-contexto en el campo o en un elemento que lo rodea pone antes del mensaje de cuál se trata («Identificación oficial: …»). Cuando el que rechaza es el servidor, el título lo dice («No se pudo enviar: revisa 1 respuesta.»). Al corregir el último error el resumen desaparece.

**Por qué.** Sin resumen, quien usa lector de pantalla no sabe cuántos errores hay ni dónde; sin foco, no se entera.

**Nivel.** BASE · **Origen.** A FRM-33; B FRM-VAL-02; B FRM-VAL-07; P116 (proyecto de acreditaciones, 17 oct 2026) · *decisión heredada*

**Verificación.** 01-por-pasos; 02-una-pagina; 05-accesibilidad (target-size); 07: contexto y título del servidor (P116)

### FRM-29 · El estado de error vive en aria-invalid y se comunica con icono, texto y borde

**Regla.** El control inválido lleva aria-invalid="true" y aria-describedby al mensaje; el CSS lee el atributo. El mensaje lleva icono y texto; el borde cambia de color y grosor. Nada se comunica sólo con color.

**Por qué.** Una clase .invalido duplica el estado; el color solo excluye a quien no lo distingue.

**Nivel.** BASE · **Origen.** A FRM-37; B FRM-VAL-05 · *decisión heredada*

**Verificación.** auditor-css A10; 05-accesibilidad

### FRM-30 · Validaciones por formato: nombre, correo, teléfono de 10 dígitos, CP de 5 dígitos, fecha real (también día/mes/año), hora, numérico, texto, coordenadas, folio, folio fiscal, contraseña

**Regla.** Cada dato de formato conocido se valida con la regla del catálogo: el correo necesita una sola @ y un dominio con punto, no lleva espacios (se pide quitarlos, no se quitan en silencio) ni comas o puntos seguidos, y sugiere sin bloquear ante errores de dedo frecuentes; el RFC conserva la Ñ (se quitan los acentos, no la tilde de la Ñ); el teléfono se normaliza a 10 dígitos quitando espacios, guiones, +52, el 1 de los celulares («+52 1 55…») y el 044, 045 o 01 de antes; el CP exige 5 dígitos y, si está configurado, el ámbito de la Ciudad (01000–16999); la fecha debe existir (AAAA-MM-DD es el formato interno; toda fecha que el formulario escribe o anuncia a la persona va en día/mes/año), y el mensaje de límite (min, max) da la fecha en día/mes/año en los dos formatos; el número respeta min, max y step. El campo de contraseña lleva debajo, nunca encima, la casilla «Mostrar contraseña»; los campos de contraseña seguidos comparten una, y al enviar se vuelven a tapar. El código que llega por correo (formato «codigo-correo») son 6 números y se acepta con espacios o guion. El folio fiscal de una factura (formato «folio-fiscal») es un UUID de 36 caracteres en grupos 8-4-4-4-12, que se acepta en minúsculas y sin guiones y se guarda en mayúsculas con ellos. En el número, una coma se toma como punto decimal («12,5»), salvo que agrupe miles («1,500», «12,345.50»): eso no se adivina, se pide escribirlo sin comas. Una fecha escrita no pasa de 20 caracteres y ninguna expresión del catálogo tarda más con un texto largo. El año de una fecha va de 1900 a 2100 cuando ningún otro límite lo dice («0100» y «9999» son errores de dedo). El texto pierde los caracteres de control y los invisibles (como el espacio de ancho cero), y los dígitos de ancho completo cuentan como dígitos. En el nombre, el apóstrofo tipográfico (el del teclado del iPhone: «D’Angelo») se guarda como apóstrofo simple. Una fecha escrita día/mes/año en un campo de fecha se guarda como AAAA-MM-DD y la revisión la muestra día/mes/año; un año de dos cifras («23/07/85») se pide completo.

**Por qué.** Cada formulario que inventa su propia regla de correo o teléfono produce datos incomparables.

**Nivel.** BASE · **Origen.** encargo 5.5; C10; P70 (proyecto de acreditaciones, 16 oct 2026); P42 (proyecto de acreditaciones, 15 oct 2026); P73 (proyecto de acreditaciones, 17 oct 2026); P82 (proyecto de acreditaciones, 17 oct 2026); P98 (proyecto de acreditaciones, 17 oct 2026); P112 (proyecto de acreditaciones, 17 oct 2026); P129 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** guía: probador; 06-servidor; validaciones.config.js; 06: RFC con Ñ (P129); 08: «1,500» (F2-01), texto enorme en una fecha (E3-03); 08: invisibles, ancho completo y años (E3-09, E3-10); 08: correo, teléfono, apóstrofo y fechas (C5-08, F2-11, C5-01)

### FRM-31 · Las validaciones cruzadas marcan los campos implicados y pueden ser advertencia

**Regla.** Una cruzada (data-cruzada con data-cruzada-campos) se evalúa cuando todos sus campos tienen valor, marca el campo que la lleva y el otro, y se libera en ambos al corregir. Con data-cruzada-nivel="advertencia" (ámbar, con icono) informa sin bloquear; cp↔colonia es advertencia por omisión.

**Por qué.** Marcar sólo un campo manda a corregir el que estaba bien; bloquear por un catálogo que puede estar desactualizado impide envíos legítimos.

**Nivel.** RECOMENDADO · **Origen.** encargo 5.5 · *decisión del encargo*

**Verificación.** 04-modulos.prueba.mjs: cruzada CURP↔fecha; cascadas (advertencia)

### FRM-32 · Se exige lo obligatorio: no se avanza ni se envía con pendientes

**Regla.** Continuar y enviar validan todo lo visible y activo; los campos ocultos por condición no cuentan. La casilla de declaración o consentimiento es obligatoria y nunca va premarcada.

**Por qué.** Un envío incompleto genera un registro que hay que completar después; un consentimiento premarcado no es consentimiento.

**Nivel.** BASE · **Origen.** A FRM-38; B FRM-DP-02 · *decisión heredada*

**Verificación.** 01-por-pasos: enviar sin casillas; guía: sí y no

### FRM-33 · El navegador ayuda; el servidor defiende con las mismas reglas

**Regla.** Todo lo que valida el navegador lo vuelve a validar el servidor con el mismo validaciones.config.js y el esquema que se deriva del HTML (herramientas/esquema-desde-html.mjs). El servidor del sistema además revisa la firma de los archivos, el límite por origen y la idempotencia (fuera de validar.mjs, que valida los datos). El esquema del servidor se toma sólo de lo que está dentro del <form>: un control de la página fuera de él no es parte de ningún campo. El servidor revisa el largo máximo (maxlength) antes de normalizar, como lo limita el navegador. El servidor aplica también: el nivel de cada cruzada como en el navegador (una que no bloquea, como curp-sexo, es advertencia y deja una señal), el mínimo y el máximo de opciones, el periodo de un data-rango, las cruzadas dentro de cada fila de un grupo repetible, los límites de archivos del campo (data-max, data-mb, data-total-mb) y la configuración del formulario (validaPayload(…, { config: FORMKIT_CONFIG }), basta lo que cambia). Sin un catálogo que el esquema pide, lo que depende de él no se acepta ni se rechaza en silencio: queda una señal. Las claves que el esquema no conoce se rechazan con los primeros 20 errores y un resumen, no con uno por clave.

**Por qué.** La validación del navegador se salta con una petición directa; una segunda lista de reglas se desactualiza.

**Nivel.** BASE · **Origen.** A FRM-70; B FRM-VAL-08; P90 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 06-servidor-y-herramientas.prueba.mjs; 04-modulos: esquema vs navegador; 08: validaPayload con 1 MB en una fecha (E3-03); 08: paridad del servidor (A1-02 a A1-09); 08: 100 000 claves desconocidas (E3-12)

## 5. Acciones y retroalimentación

### FRM-34 · Una sola acción principal por pantalla

**Regla.** Cada pantalla, y cada diálogo, que cuenta como pantalla propia, tiene un solo botón relleno: guinda para avanzar o, dentro de una confirmación destructiva, rojo. Lo demás es secundario (gris con borde), peligro, enlace-botón o botón de icono con nombre accesible y 44 px. El peligro es sólo para lo destructivo y siempre con confirmación: el botón que la abre va con contorno rojo (.btn-peligro-contorno) y el que hace el daño, dentro de la confirmación, en rojo relleno con texto blanco (.btn-peligro), para que pese más que «Volver sin cambios». Cuando un renglón o una ficha tiene varias acciones, cada una lleva el color de lo que hace en su versión suave (fondo claro, sin competir con la principal): .btn-confirma-suave para recibir, aceptar o recuperar; .btn-peligro-suave para anular o cancelar; .btn-regreso-suave para devolver, reabrir o deshacer; .btn-neutro-suave para editar o corregir un dato; ver o imprimir van como enlace-botón. Si la acción principal de la pantalla confirma lo recibido, su botón relleno puede ser verde (.btn-confirma) en lugar de guinda. Lo elegido (página actual, pestaña abierta, opción marcada) va en azul: el guinda es sólo de la acción principal.

**Por qué.** Dos botones guinda compiten y la persona no sabe cuál la lleva adelante.

**Nivel.** BASE · **Origen.** A FRM-40; B FRM-ACC-01; P114 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 18 oct 2026; P232 (SIGO, 22 dic 2026) · *decisión heredada*

**Verificación.** guía: botones; sí y no; 07: peligro relleno y de contorno (P114); 07: botones suaves por significado (P232)

### FRM-35 · «Atrás» es un enlace azul con flecha, nunca un botón gris

**Regla.** Retroceder se presenta como enlace-botón azul con flecha a la izquierda; nunca compite visualmente con la acción principal ni se confunde con «Cancelar».

**Por qué.** Un «Atrás» gris junto a «Continuar» guinda se pulsa por error; la flecha dice la dirección sin leer.

**Nivel.** BASE · **Origen.** A FRM-41; B FRM-ACC-01; C7; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** guía: botones; nucleo.css .btn-atras; 08: «Atrás» azul con su flecha (A1-12)

### FRM-36 · Los botones dicen qué hacen; nunca «Aceptar», «OK» ni «Confirmar»

**Regla.** La etiqueta es un verbo concreto con su objeto («Enviar solicitud», «Guardar borrador», «Descartar borrador»), nunca «Aceptar», «OK», «Confirmar» ni «Sí». Los botones de icono llevan aria-label; los de descarga dicen formato y peso. FormKit.confirma avisa en la consola si su botón no repite el verbo: sin «si», o con «Aceptar», «Confirmar», «Sí» u «OK».

**Por qué.** «Aceptar» no dice qué se acepta; un icono sin nombre es un botón mudo para el lector de pantalla.

**Nivel.** BASE · **Origen.** B FRM-ACC-02; auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 03-anchos: ningún botón sin nombre; guía: botones; 08: aviso de FormKit.confirma (F2-13)

### FRM-37 · Un botón no se deshabilita en silencio: aria-disabled y aria-busy

**Regla.** Mientras se envía, el botón lleva aria-disabled y aria-busy con texto «Enviando…» y conserva el foco; al terminar se recupera. Si un botón no está disponible, se deja pulsar y se explica, o se marca con aria-disabled, nunca con disabled (disabled queda para los campos que no aplican, FRM-14). «Enviando…» se anuncia y el botón no se ve apagado: la persona tiene que leerlo. El texto cambia con FormKit.textoBoton(boton, texto), que conserva el icono del botón: «Guardar» con su icono pasa a «Guardando…» con el mismo icono y regresa igual.

**Por qué.** disabled saca el botón del orden de tabulación y el lector de pantalla no sabe por qué desapareció.

**Nivel.** BASE · **Origen.** A FRM-42; B FRM-ACC-03; auditoría del estándar, 18 oct 2026; decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *decisión heredada*

**Verificación.** 01-por-pasos: el botón se recupera; 02-una-pagina: agregar al máximo; 08: «Enviando…» (B4-04); 07: el icono sobrevive a «Enviando…» (1.8)

### FRM-38 · Toda acción que no se deshace o que afecta a otra persona pide confirmación dentro de la página, con sus consecuencias

**Regla.** Rechazar, cancelar, cerrar un trámite, descartar, eliminar o quitar algo con datos que no se recuperan (una fila con lo capturado, FRM-22) abren un diálogo nativo con role=alertdialog (FormKit.confirma): la pregunta nombra la acción y su objeto («¿Rechazar la solicitud EJ-123?»), la lista dice qué pasará (consecuencias), «No se puede deshacer.» se escribe con su icono cuando aplica (irreversible), el botón que actúa repite el verbo («Rechazar solicitud», nunca «Aceptar») y va en rojo relleno si es destructivo, y el foco inicial va a «Volver sin cambios». Escape vuelve sin cambios y el foco regresa al botón que lo abrió. Guardar una nota, quitar un archivo que se puede volver a elegir u otra acción recuperable no pide confirmación. Una confirmación en línea, dentro de la misma pantalla (descartar el borrador), sigue las mismas reglas: el foco va a la opción segura y el botón repite el verbo. Nunca window.confirm. Si la franja del borrador no trae su pregunta en el HTML ([data-borrador-confirma]), «Empezar de nuevo» pregunta con el módulo «modal»; nunca borra sin preguntar. Lo que no se deshace y pesa (cancelar una solicitud, bloquear una cuenta) puede pedir además una confirmación escrita: «Para confirmar, escribe CANCELAR»; el botón se activa cuando la palabra coincide, pulsarlo antes dice qué falta, y se comprueba otra vez al enviar y en el servidor.

**Por qué.** window.confirm no se puede estilizar ni accesibilizar y en algunos visores no aparece; un diálogo que enfoca «Eliminar» borra con Enter por accidente; preguntar igual para guardar una nota que para cerrar un trámite enseña a confirmar sin leer.

**Nivel.** RECOMENDADO · **Origen.** A FRM-44; B FRM-ACC-04; P113 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026; P234 del proyecto de acreditaciones (20 dic 2026): confirmación escrita; aquí, P240 · *decisión heredada*

**Verificación.** 04-modulos: diálogo de confirmación; 02-una-pagina: quitar fila; 07: consecuencias y foco (P113); 08: descartar sin la pregunta en el HTML (B5-12); 07: confirmación escrita en FormKit.confirma y en un formulario (P240)

### FRM-39 · Cuatro avisos, cada uno con el icono de su tono, título, texto y rol

**Regla.** Neutro (informa, sin rol, icono info), advertencia (ámbar, sin bloqueo, icono alerta), bloqueo (rojo, role=alert, icono error) y éxito (verde, role=status, icono ok). El icono de su tono va siempre. Un aviso de más de una frase lleva título (.aviso-titulo) que dice de un vistazo si algo salió bien, quedó pendiente o se rechazó. Lo que impide continuar es asertivo; lo demás es cortés. El aviso que responde a una acción de la persona recibe el foco; FormKit.aviso(lugar, {tono, titulo, texto, pasos, foco}) lo pinta así, con su cuerpo en <div class="aviso-texto">: texto puede ser un nodo (un párrafo con un enlace) y pasos, la secuencia «qué sigue». Un aviso nunca sustituye al mensaje del campo. Ningún aviso usa el guinda (ni de fondo, ni de borde, ni de texto) y el guinda no va junto a un mensaje de error: se parece al rojo de error (decisión de la Secretaría, 20 oct 2026); los colores no cambian.

**Por qué.** Un aviso rojo para todo entrena a ignorarlo; un alert cortés no se oye; una frase larga sin título no deja ver si algo salió bien o mal.

**Nivel.** BASE · **Origen.** encargo 5.4; P115 (proyecto de acreditaciones, 17 oct 2026); P131 (proyecto de acreditaciones, 18 oct 2026); decisión de la Secretaría, 20 oct 2026: el guinda no se usa en avisos ni junto a un mensaje de error · *decisión del encargo*

**Verificación.** guía: botones y avisos; 05-accesibilidad; 07: FormKit.aviso (P115); 07: aviso con pasos y enlace (P131); 08: ninguna hoja pinta de guinda un aviso, un error, el resumen, la franja o el recordatorio (decisión 21)

### FRM-40 · Lo que cambia sin recargar se anuncia, y todo aviso se ve sin buscarlo

**Regla.** Errores, avisos, resultados de paginación, pasos, copiar, archivos agregados o quitados, cambios de estado y cambios de pestaña se anuncian en una región viva (FormKit.anuncia). Todo anuncio se ve en pantalla, con su texto o con el cambio que describe (la fila que se va, el dato que se llena): nada se dice sólo al lector. FormKit.anuncia(texto, {visible: elemento}) escribe el texto también en ese elemento y lo muestra. Un aviso se ve sin buscarlo: si responde a una acción, la página va hasta él y recibe el foco; si llega solo mientras la persona escribe, queda fijo arriba, encima de lo que esté abierto, con su ✕ y sin quitar el cursor (FormKit.aviso con llega: true). Los diálogos van al centro, también en teléfono. Un aviso de algo que falló se queda hasta que la persona lo quita y otro aviso no lo sustituye; si se quita solo lo que salió bien, dura al menos 8 segundos. Lo que se muestra y recibe el foco en el mismo momento se enfoca con FormKit.enfoca, para que Safari también lleve la página hasta ahí. El foco se mueve sólo en tres casos: (a) a lo nuevo que la persona pidió: el título del paso, del acuse, del resultado o de la pantalla de límite; el resumen de errores; el aviso que responde a su acción; el campo que abre «Editar»; el primer campo de una fila agregada; el inicio de la lista al cambiar de página; (b) de vuelta al control que abrió un diálogo, un visor o una ayuda, y a la opción segura dentro de una confirmación; (c) al control más cercano cuando el que tenía el foco desaparece (un archivo o una fila que se quita). Un título que recibe el foco por programa no lleva anillo: no es un control y a la vista parecía un error; el lector de pantalla lo anuncia igual. Un diálogo que abre la página se abre con FormKit.abreDialogo, para que el foco no caiga en la ✕; y el campo al que se llega con el teclado no queda bajo los botones fijos del diálogo.

**Por qué.** Lo que aparece en silencio no existe para quien no ve la pantalla; lo que sólo se oye no existe para quien la ve sin lector. Un aviso al final de la página o pegado al borde de abajo se pierde a la mitad de un formulario.

**Nivel.** BASE · **Origen.** A FRM-49; P117 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 18 oct 2026; P239, P248 y P249 (proyecto de acreditaciones, 23 dic 2026); P252 (SIGO, 25 dic 2026), pedido de la Secretaría; P258 (proyecto de acreditaciones, 29 dic 2026) · *decisión heredada*

**Verificación.** 05-accesibilidad; 07: anuncio con su elemento, límite de filas, descarga fallida y archivos llenos (P71 y P117); verificación manual con lector de pantalla (no automatizable); 07: título sin anillo (P239), botones fijos que no tapan el campo (P248) y FormKit.abreDialogo (P249); 07: avisos fuera de la pantalla, el que llega solo y diálogos al centro en teléfono (P252); 07: foco a lo recién mostrado (P258)

### FRM-41 · Copiar y compartir confirman con palabras

**Regla.** Copiar un folio o un dato de solo lectura cambia el texto del botón a «Copiado» un momento y lo anuncia; si el portapapeles falla se dice «No se pudo copiar». Compartir usa la API nativa si existe y, si no, copia lo mismo que compartiría (data-compartir-url="" comparte sólo el texto).

**Por qué.** Un clic sin confirmación deja la duda; un fallo silencioso hace que la persona copie a mano lo que creía copiado.

**Nivel.** RECOMENDADO · **Origen.** encargo 5.4 · *decisión del encargo*

**Verificación.** 01-por-pasos: copiar folio; 04-modulos: copiar

### FRM-82 · Una decisión del personal termina en un resultado que dice qué pasó, a qué hora y quién

**Regla.** Al validar, rechazar, devolver para corregir, turnar o cerrar un trámite, la pantalla muestra el resultado (módulo «resultado», FormKit.resultado): título con el resultado y su objeto («Solicitud EJ-123 rechazada»), el tono de una de las cinco familias de FRM-83 en icono y palabras, «Quedó guardado a las HH:MM · quien» con la hora de la Ciudad (y la fecha si no fue hoy), el motivo citado tal como se escribió, lo que sigue como secuencia numerada (pasos, FRM-84) y una acción para seguir. El panel de decisión que ya no aplica se oculta. El foco va al título y se anuncia. Una fecha del servidor sin hora es ese día (no el anterior), y una que no es fecha no deja la pantalla sin resultado.

**Por qué.** Sin un resultado claro, quien decide no sabe si su decisión quedó registrada, y sin hora ni nombre no hay a quién preguntar.

**Nivel.** RECOMENDADO · **Origen.** P113 (proyecto de acreditaciones, 17 oct 2026); P119 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 19 oct 2026 · *mejor práctica adicional*

**Verificación.** guía: resultado; 07: resultado con hora, quién y motivo (P113) y con lo que sigue (P119); 08: fechas del servidor (B5-09)

### FRM-83 · Las etiquetas de estado usan cinco familias con significado fijo, icono y palabra

**Regla.** Si el formulario o la pantalla muestran el estado de un trámite o un registro, lo hacen con el módulo «estado», en cinco familias según a quién le toca qué: hecho (estado-ok, verde: validado, aprobado), te toca actuar (estado-atencion, ámbar: corregir, completar, un borrador sin enviar), en marcha (estado-proceso, azul: en revisión, en trámite), cerrado sin éxito (estado-rechazo, rojo: rechazado, cancelado, vencido) y terminado (estado-terminado, gris: concluido, archivado). Cada una lleva su icono y la palabra dice el estado. Cada estado de un sistema cae en una de las cinco; no se inventan tonos ni se usa el color solo. FormKit.estado(el, {tono, texto}) lo cambia y, si cambia por una acción de la persona, lo anuncia. Una etiqueta larga se parte en renglones y nunca ensancha su tarjeta ni su tabla en teléfono; sólo en una tabla de computadora va en una línea.

**Por qué.** Muchos tonos sin regla obligan a aprender una leyenda por sistema, y una etiqueta sólo de color no dice nada a quien no distingue colores.

**Nivel.** OPCIONAL · **Origen.** P118 (proyecto de acreditaciones, 17 oct 2026); P126 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026 · *mejor práctica adicional*

**Verificación.** guía: etiquetas de estado; contraste C45 a C49; 07: familias e iconos (P118); 07: etiqueta larga en teléfono (P126)

### FRM-84 · Varias acciones en orden van en una secuencia numerada, no en un párrafo

**Regla.** Cuando hay que decir dos o más acciones en orden (qué sigue después del acuse o de una decisión, qué hacer para corregir, los pasos de un trámite en su ficha), van en una lista numerada <ol class="secuencia"> con un <li class="secuencia-item"> por acción: cada una es una sola acción con su verbo y, si no la hace la persona, dice quién la hace («La Secretaría revisa…»). Nunca encadenadas en un párrafo («Abra el expediente… El siguiente paso es… La persona ve…»). La secuencia es del núcleo: sirve en el acuse (centrada), en el resultado y en FormKit.aviso (pasos), en un aviso escrito en el HTML y en cualquier pantalla.

**Por qué.** En un párrafo, quien lee pierde la cuenta de cuántas acciones son, en qué orden van y cuál le toca.

**Nivel.** BASE · **Origen.** P119 (proyecto de acreditaciones, 17 oct 2026); P131 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026 · *mejor práctica adicional*

**Verificación.** guía: botones y avisos, resultado y sí y no; 07: secuencia fuera del acuse (P119)

### FRM-89 · Lo capturado no se pierde al cerrar: barra de cambios sin guardar

**Regla.** Un formulario de captura que se abre y se cierra (alta o edición en un diálogo) toma su huella al abrirse; si al cerrarlo cambió, en lugar de cerrar muestra dentro una barra ámbar «Hay cambios sin guardar» con «Seguir editando», que recibe el foco, y «Cerrar sin guardar». Escape, el botón de cerrar y el clic fuera de la caja llevan a la misma barra. Un formulario de página sin borrador pide confirmación al navegador antes de salir. Tras guardar con éxito se toma la huella de nuevo (módulo «cambios»).

**Por qué.** Un clic fuera de la caja o un Escape por costumbre borraban en silencio diez minutos de captura, y la persona creía que se había guardado.

**Nivel.** RECOMENDADO · **Origen.** decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *mejor práctica adicional*

**Verificación.** 07: Escape, botón y velo muestran la barra; «Seguir editando» conserva lo escrito y «Cerrar sin guardar» cierra; sin cambios cierra directo; tras guardar no pregunta (1.8)

### FRM-90 · Una operación que tarda se dice al centro, encima de todo, y su éxito también

**Regla.** Subir archivos, crear un documento desde una plantilla, asignar un número o generar un informe muestran, además del botón con aria-busy, un aviso grande al centro y encima de todo (FormKit.trabajando, módulo «trabajando») que dice qué pasa y «No cierres esta ventana», y que no se cierra con Escape ni con un clic mientras trabaja. Hoja con flecha que sube para archivos; círculo que gira para lo demás; con movimiento reducido, sin animación. Al terminar, el éxito va en el mismo lugar, con palomita, y se quita solo o con un clic. Los mensajes de guardado de un diálogo abierto van dentro del diálogo, no detrás de su velo; un error nunca va en este aviso: va junto al campo o en el aviso del formulario.

**Por qué.** Con el botón apagado y nada más, la persona no sabe si el sistema sigue trabajando: vuelve a pulsar, recarga o cierra la ventana a media subida, y el registro queda a medias.

**Nivel.** RECOMENDADO · **Origen.** decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *mejor práctica adicional*

**Verificación.** 07: el aviso no se cierra con Escape mientras trabaja, anuncia su texto, muestra la palomita y se quita solo; con una promesa fallida se quita y el error sigue (1.8)

## 6. Borrador y envío

### FRM-42 · Todo formulario largo guarda borrador en el dispositivo y lo ofrece al volver

**Regla.** Con data-borrador el núcleo guarda los datos y el paso en el almacén local (versionado con data-borrador-version) y al volver muestra una franja («Hay un borrador guardado el …») con «Recuperar borrador» y «Empezar de nuevo»; «Empezar de nuevo» pide confirmación en la franja, con el foco en «Conservar» y el botón «Descartar borrador» (FRM-38). Sin franja en la página, el borrador se recupera solo al volver. El aviso dice que el borrador aún no se presenta. La fecha del borrador se escribe como la del acuse: en la zona de la Ciudad y en 24 horas. El borrador empieza con el primer gesto de la persona en el formulario (escribir, elegir, tocar, soltar un archivo): lo que la página escribe sola, como al precargar una solicitud para continuarla, no crea un borrador. Mientras la franja espera la respuesta de la persona, no se guarda nada: lo que escriba antes de elegir no reemplaza al borrador guardado. Con su respuesta, el borrador vuelve a guardarse. La franja ofrece también «No guardar en este equipo» ([data-borrador="no-guardar"]): borra el borrador y, mientras la pestaña siga abierta, no se guarda nada (equipos compartidos). Al abrir cualquier formulario del estándar se borran los borradores vencidos de todo el sitio, no sólo el suyo, y un borrador con fecha futura se descarta. Un borrador alterado (paso fuera de rango, opciones que no son lista, historial de sugerencias raro) no detiene el formulario, y uno con fecha en el futuro se borra. Si el equipo no deja guardar (almacén lleno o bloqueado), el renglón del borrador lo dice. Lo que se contesta en cada visita (el consentimiento, «No soy un programa automático») lleva data-sin-borrador y vuelve sin marcar. Al recuperar el borrador, un aviso a la vista dice en qué paso quedó la persona y qué tiene que volver a llenar porque no se guarda en el equipo, y recibe el foco; «Empezar de nuevo» vacía también lo que el navegador haya repuesto en pantalla. Con el mismo formulario en dos pestañas, cada una dice a la vista que la otra guardó; si la otra envía, ésta deja de guardar y lo dice. Al volver con «Adelante», las condiciones se ponen al día con lo que el navegador repuso. El aviso «Borrador guardado» tiene su renglón reservado: aparecer no mueve el formulario.

**Por qué.** Perder diez minutos de captura por cerrar la pestaña es la causa principal de abandono.

**Nivel.** RECOMENDADO · **Origen.** A FRM-14; A FRM-17; B FRM-EST-04; P128 (proyecto de acreditaciones, 18 oct 2026); P148 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: borrador se guarda, se ofrece y se restaura; 07: la precarga no crea borrador (P148); 08: escribir antes de contestar la franja (C4-01); 08: borradores vencidos de otros formularios y «No guardar en este equipo» (E1-05); 08: borrador alterado y almacén que no guarda (E3-07, B5-14); 08: recuperar y descartar (C4-10, C4-05), dos pestañas (C4-02), consentimiento (C4-12), «Borrador guardado» (C2-11)

### FRM-43 · El borrador del dispositivo nunca guarda campos sensibles ni archivos, y se invalida con la estructura

**Regla.** Los campos con data-sensible y los archivos no se guardan en el borrador del dispositivo: los sensibles se piden de nuevo. Los archivos vuelven sólo si la página da un proveedor (FormKit.iniciar(form, { borradorArchivos: { guarda, lee, borra } })), que decide dónde guardarlos, por ejemplo en su servidor; el estándar nunca los guarda en el dispositivo por su cuenta. El proveedor recibe cada archivo tal como se enviaría: sin conservarExif, la foto ya limpia (sin EXIF ni ubicación, sea JPG, PNG o WebP), derecha y, si se recodificó, con nombre .jpg, para que al volver coincida su firma. Un borrador de otra versión del formulario o caducado no se ofrece. El borrador se escribe también al salir de la página (pagehide) y se borra al enviar. Tampoco van al borrador las contraseñas y los códigos (type="password", formato contrasena, autocomplete *-password, one-time-code, cc-*), aunque el campo no declare data-sensible, ni lo que se calcula de un dato sensible (la fecha de nacimiento que sale de la CURP, la edad que sale de esa fecha).

**Por qué.** Un nombre y un correo en el almacén local de una computadora compartida son una fuga; un borrador viejo contra un formulario nuevo produce datos inconsistentes.

**Nivel.** RECOMENDADO · **Origen.** A FRM-15; A FRM-16; B FRM-DP-03; P148 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: lo sensible se pide de nuevo; el borrador se borra al enviar; 07: archivos con el proveedor de la página (P148); 08: contraseña sin data-sensible (E1-02), PNG con ubicación al proveedor (E1-03), fecha derivada de la CURP (E1-01)

### FRM-44 · Todo envío tiene límite de espera, clave de idempotencia y dice qué pasó

**Regla.** El envío lleva AbortController con plazo configurable y una clave de idempotencia por envío, la misma en cada reintento hasta que el servidor lo reciba. El fallo (red, plazo, error del servidor) se dice con palabras en un aviso de bloqueo que recibe el foco; lo capturado se conserva y el botón se recupera. El límite de peticiones (429) abre una pantalla propia con «Volver». El aviso de un envío fallido se queda hasta que la persona cambia un dato o vuelve a enviar: no se oculta al mover el foco, porque el botón de abajo subiría a media pulsación y el clic se perdería. Un 2xx es un envío recibido aunque no traiga JSON (204, «OK», null): no se dice que falló. Desde que el servidor lo recibe nada cuenta como envío fallido; si lo que la página hace después falla, se dice que el envío se recibió y que no se envíe de nuevo. El borrador se borra después de mostrar el acuse. Tras un envío logrado la clave se renueva: si el formulario sigue en pantalla (captura en serie), el siguiente registro lleva otra clave y vuelve a guardar borrador. Sin enviar propio, el envío por omisión va en JSON y, con archivos, en multipart/form-data: la parte payload lleva el JSON y cada archivo va en una parte archivo, en orden. El plazo corre desde que se envía y vale aunque un enviar propio no atienda la señal. Un rechazo se dice completo: los errores de un campo junto a él y los demás, con sus palabras, en el aviso de envío. Si la página tiene acuse y su módulo no cargó, un envío recibido se dice con su folio. Si una foto que se procesaba termina con error, el envío se detiene y lo dice junto al campo. Las dos plantillas tienen su pantalla de límite. Si el aviso de un envío fallido quedó en un paso que no se ve, ese paso se abre.

**Por qué.** Un giro eterno y una pantalla en blanco son el peor error posible; un reenvío sin idempotencia duplica registros.

**Nivel.** BASE · **Origen.** A FRM-42; A FRM-43; B FRM-SEG-02; P87 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: error simulado, límite y éxito; 07: aviso de envío fallido; 08: envíos recibidos sin JSON (B5-05), captura en serie (C4-08); 08: multipart, rechazo completo, plazo, sin acuse y foto con error (B5-07, B5-08, B5-10, B5-13, E3-04); 08: límite en una página (C4-13)

### FRM-45 · El envío no se duplica

**Regla.** Mientras el envío está en curso el botón está ocupado y un segundo clic no manda nada; Enter en un campo intermedio avanza de paso en lugar de enviar. Un envío a la vez: otro clic o Enter mientras se envía no lo repite.

**Por qué.** Dos clics nerviosos en «Enviar» crean dos registros.

**Nivel.** BASE · **Origen.** A FRM-42 · *decisión heredada*

**Verificación.** formkit.core.js enviar(); 01-por-pasos

## 7. Ubicación y domicilio

### FRM-46 · La dirección se pide escrita y el mapa nunca es el único camino

**Regla.** El domicilio se pide en campos (alcaldía, colonia, código postal, calle y número) y el mapa, si existe, es una ayuda adicional: siempre hay alternativa por texto o por coordenadas. El resultado de cualquier cruce se dice con palabras, no sólo con color.

**Por qué.** Un mapa no se opera con teclado ni con lector de pantalla; sin mosaicos queda en blanco.

**Nivel.** RECOMENDADO · **Origen.** A FRM-50; B FRM-UBI-05; B FRM-UBI-06 · *decisión heredada*

**Verificación.** guía: mapa (vías); manifiesto «mapa»

### FRM-47 · Cascada alcaldía → colonia → código postal con catálogo versionado y camino inverso

**Regla.** La cascada (módulo «cascadas») toma sus filas de FORMKIT_CATALOGOS.<nombre> con fuente y fecha de corte declaradas; cambiar un padre reinicia a los hijos y lo anuncia; el código postal va primero y escribirlo propone alcaldía y colonia; la colonia propone el CP. Sin catálogo se muestra la captura manual. El catálogo que viaja con el paquete es ficticio y se sustituye por el oficial. Sin catálogo se oculta la lista entera ([data-cascada-lista]) y no cada campo, de modo que ninguna condición la vuelva a mostrar; la captura manual ([data-cascada-manual]) pide alcaldía y colonia, y el código postal se queda. El esquema marca qué campos son de la lista y cuáles de la captura manual: si llega la manual, el servidor exige ésa y no la lista. Cada select de la cascada se contrasta con su catálogo (por su nombre en data-catalogo, sea un arreglo o {filas}) y la colonia, con la alcaldía elegida. Una fila incompleta del catálogo se omite con un aviso en la consola y no detiene la página.

**Por qué.** Una lista de colonias escrita en el HTML se desactualiza y pesa; obligar a elegir alcaldía cuando la persona sabe su CP es un paso de más.

**Nivel.** OPCIONAL · **Origen.** encargo 5.2; auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** 04-modulos: cascadas; 01-por-pasos: cascada por CP y regreso; 08: cascada sin catálogo de punta a punta; catálogo como arreglo, dos catálogos y fila rara (B5-01, A1-02, B5-03)

### FRM-48 · El código postal lleva cinco dígitos, se conserva como texto y su ámbito es configurable

**Regla.** El CP se valida con cinco dígitos y se guarda como texto (conserva el cero inicial). Si el formulario declara ámbito (FORMKIT_CONFIG.ambito.cp, por omisión 01000–16999 para la Ciudad de México), un CP fuera se rechaza con el mensaje configurado.

**Por qué.** Como número, 01000 se vuelve 1000; un CP de otra entidad en un formulario de la Ciudad se detecta hasta que alguien revisa los datos.

**Nivel.** BASE · **Origen.** encargo 5.5; C10 · *decisión del encargo*

**Verificación.** guía: probador cp; 06-servidor

### FRM-49 · El punto en el mapa se coloca con toque, arrastre o teclado, se confirma y no se pide geolocalización por omisión

**Regla.** El mapa (Leaflet autoalojado con gestos: un dedo desplaza la página, dos el mapa) coloca el punto al tocar, permite arrastrarlo y, con el mapa enfocado, Enter lo coloca en el centro. Con data-confirmar el punto debe confirmarse. Las coordenadas se dicen en texto como latitud, longitud; viajan como punto GeoJSON [lon, lat] en EPSG:4326 con seis decimales. La geolocalización del dispositivo sólo se ofrece con data-geolocalizacion. El ámbito se acota y un punto fuera se dice al momento. Al recuperar el borrador, el punto confirmado vuelve confirmado. Enter sobre «+» o «−» acerca o aleja y nada más. Si no se obtiene la ubicación, el aviso va en su propio renglón y el punto ya elegido se queda. Las coordenadas que el enlace corrige (sin signo menos) llegan al mapa ya corregidas. Acercar y alejar llevan su nombre en español y miden 44 px. Una ubicación del dispositivo con más de 100 m de imprecisión (FORMKIT_CONFIG.mapa.aproximadaM) se dice aproximada. El complemento de gestos no lleva <script> en la página: su dirección va en FORMKIT_CONFIG.mapa.gestos y el módulo lo carga sólo si Leaflet cargó (sin Leaflet no hay error en la consola), y sin Leaflet el punto de un borrador se conserva.

**Por qué.** Un mapa que atrapa el desplazamiento del teléfono bloquea la página; un punto sin confirmar se envía por un roce; pedir permiso de ubicación sin motivo ahuyenta.

**Nivel.** OPCIONAL · **Origen.** A FRM-53; A FRM-54; B FRM-UBI-01; B FRM-UBI-03; auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: mapa toca, confirma; mapa.js; 08: borrador con el punto confirmado (F2-02); 08: mapa (F2-04, F2-05); 08: mapa en español, ubicación aproximada y sin Leaflet (G2-02, B6-03, B6-04)

### FRM-50 · El mapa base, el marcador y el cruce son del proyecto, no de un tercero

**Regla.** Las teselas se declaran en FORMKIT_CONFIG.mapa (teselas, atribucion, centro, zoom), vacías por omisión: sin teselas el punto sigue pudiendo colocarse. El marcador es propio e incrustado. El cruce con capas (alcaldía, suelo, competencia) se resuelve en el servidor contra la capa completa.

**Por qué.** Una tesela o un icono que no carga por política de red deja el mapa en blanco; un cruce en el navegador es manipulable.

**Nivel.** OPCIONAL · **Origen.** A FRM-55; A FRM-56; A FRM-57; B FRM-UBI-04; B FRM-LIB-03; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 03-anchos: nada se pide a un tercero; mapa.css marcador

## 8. Archivos y evidencia

### FRM-51 · La zona de carga dice formatos, peso y número antes, y el código los aplica

**Regla.** La zona (módulo «archivos») muestra «Formatos admitidos: … Hasta N archivos de M MB» leyendo la configuración; acepta arrastrar, elegir y, en teléfono, tomar fotografía (capture). Un archivo soltado fuera de la zona no abre el navegador.

**Por qué.** Descubrir el límite después de elegir diez fotos es volver a empezar.

**Nivel.** BASE · **Origen.** A FRM-60; A FRM-64; B FRM-ARC-01 · *decisión heredada*

**Verificación.** 01-por-pasos: archivos; archivos.js

### FRM-52 · Cada rechazo dice su motivo y cada archivo muestra su estado

**Regla.** Lo que se sabe sin leer el archivo (tipo, peso, número, vacío, duplicado) se rechaza en el acto con motivo; lo que exige leerlo (firma real, dimensiones, optimización) se muestra en la lista con estado, progreso y «Reintentar». El tipo real se verifica por firma (bytes iniciales), no por extensión; los duplicados por SHA-256; el nombre se sanea. El archivo listo se ve en verde, con su estado escrito: «Se subirá al enviar · 1.2 MB», no solo el peso, porque lo elegido todavía no sube (una captura interna que guarda lo cambia a «al guardar» en la configuración); con el máximo ya cargado, «Elegir archivo» y la cámara se ocultan (y el foco pasa a «Quitar») y vuelven al quitar un archivo; con un solo archivo o un solo formato, los textos van en singular. Muchos rechazos de una vez se dicen en un solo aviso; una imagen rechazada se puede volver a elegir; un archivo apenas sobre el límite dice «más de 8 MB», no «pesa 8.0 MB». El total se mide con lo ya optimizado: varias fotos elegidas juntas no suman su peso original. La revisión sólo lista lo que se envía. Si el proveedor del borrador no puede devolver los archivos, se dice. Al terminar de procesarse otro archivo, el foco se queda donde estaba.

**Por qué.** «Archivo no válido» no dice qué cambiar; un .jpg que no es imagen pasa la extensión y rompe el servidor.

**Nivel.** RECOMENDADO · **Origen.** A FRM-61; B FRM-ARC-03; P71 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 19 oct 2026; decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *decisión heredada*

**Verificación.** 01-por-pasos: rechazo inmediato con motivo, error tras leer; 07: máximo cargado; 08: rechazos, peso, total, revisión, proveedor y foco (E3-11, E3-13, E3-04, F2-03, F2-06, F2-07); 07: «Se subirá al enviar» (1.8)

### FRM-53 · Las fotografías se optimizan en el navegador y se conserva la huella del original

**Regla.** Las imágenes se redimensionan al lado mayor configurado y se recomprimen antes de subir; viaja la huella SHA-256 del original y, sólo si conservarExif está activo, la fecha y la ubicación EXIF (desactivado por omisión, decisión C6). Sin conservarExif, la foto viaja siempre recodificada, sin EXIF ni ubicación, aunque así pese más que la original; si no se puede recodificar, al JPG se le quitan los metadatos (EXIF, XMP e IPTC). Si tampoco se pueden quitar, la foto se agrega como está: una foto no se rechaza por sus metadatos. La foto recodificada viaja con nombre .jpg (es un JPG), y un campo que admite png o webp admite también ese JPG, en el navegador y en el servidor. Al quitar los metadatos de un JPG también se quita lo que venga pegado después del fin de la imagen.

**Por qué.** Una foto de 12 MB no sube con red limitada; sin huella no se prueba que la imagen es la que se tomó; el EXIF revela la ubicación de quien toma la foto.

**Nivel.** RECOMENDADO · **Origen.** A FRM-62; A FRM-63; B FRM-ARC-02; C6; P127 (proyecto de acreditaciones, 18 oct 2026); decisión de la Secretaría, 18 oct 2026: no rechazar una foto por sus metadatos; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: sha256 en payload; validaciones.config.js ARCHIVOS; 07: foto sin EXIF aunque la recodificada pese más o no se pueda recodificar; la que no se puede limpiar se agrega (P127); 08: PNG recodificado como .jpg (E3-05)

### FRM-54 · El servidor revalida los archivos

**Regla.** El servidor comprueba de nuevo tipo real, peso, número y total, y conserva el archivo tal como lo recibió, antes de cualquier transformación propia. La firma real y el límite de peticiones se comprueban en el servidor del sistema, fuera de validar.mjs. Las extensiones del campo se leen sin espacios y en minúsculas, como en el navegador; un nombre con caracteres invisibles o de dirección, o de más de 120 caracteres, no se acepta (el navegador lo sanea y, si lo recorta, conserva la extensión). Si el campo no pide conservarExif, la fecha y la ubicación de captura que lleguen se descartan con una señal; validaPayload devuelve en archivos las copias limpias.

**Por qué.** La validación del navegador se salta; un archivo que entró sin revisar es un riesgo permanente.

**Nivel.** BASE · **Origen.** A FRM-65; A FRM-66; B FRM-ARC-03; auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** codigo/servidor/validar.mjs; 06-servidor: número, obligatorios y total (el tipo real y la firma, en el servidor del sistema); 08: extensiones, nombres y datos de captura (A1-07, E1-06, A1-16)

## 9. Datos personales y protección contra el abuso

### FRM-55 · No se pide un dato sin uso declarado; los personales declaran finalidad; los sensibles no se guardan

**Regla.** Todo campo declara data-uso. Los datos personales declaran data-finalidad y, los de identidad o contacto, data-sensible. herramientas/auditar-campos.mjs lo comprueba y el inventario (FormKit.iniciar().inventario()) lo enumera para el aviso de privacidad. Un dato de identidad o contacto (por su formato o su autocompletado) es personal aunque no lo declare: sin data-finalidad, auditar-campos falla, salvo un comentario «no personal: motivo» (la dirección de un predio, un probador). Una contraseña declara data-sensible. Lo que se calcula de un dato sensible es sensible. El inventario lista también los campos de los grupos repetibles, con su patrón (grupo.#.campo), aunque todavía no haya filas.

**Por qué.** Un dato «por si acaso» es un dato personal que hay que resguardar, justificar y suprimir con reglas.

**Nivel.** BASE · **Origen.** A FRM-80; A FRM-82; B FRM-CMP-09; norma 1.8; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** herramientas/auditar-campos.mjs D1–D3; 08: auditar-campos con un nombre sin finalidad y una contraseña sin data-sensible; inventario con acompañantes (E1-01, E1-02)

### FRM-56 · El aviso de privacidad se lee en pantalla antes de enviar y los fundamentos sin verificar quedan en hueco

**Regla.** El aviso simplificado se abre en un diálogo desde la pantalla de envío, inmediatamente antes de la casilla de declaración. Toda cita normativa que no esté verificada se deja como [Art. __, fracc. __] con el rótulo de pendiente.

**Por qué.** Un enlace a otra página no se lee; un artículo inventado llega a un documento firmado.

**Nivel.** BASE · **Origen.** A FRM-81; A FRM-94; B FRM-DP-02; B FRM-TXT-03 · *decisión heredada*

**Verificación.** 01-por-pasos: diálogo de privacidad; revisión jurídica (no automatizable)

### FRM-57 · Cuando el trámite admite anonimato, el contacto se pide sólo si la persona lo elige

**Regla.** Los datos de contacto van detrás de una pregunta condicional «¿Quieres que te contactemos?»; si la respuesta es no, no se piden ni viajan.

**Por qué.** Exigir identificarse cuando el trámite no lo necesita desalienta y expone.

**Nivel.** OPCIONAL · **Origen.** B FRM-DP-01; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: contacto condicional; 06-servidor: contacto no

### FRM-58 · Prueba de humanidad accesible, campo trampa y tiempo mínimo como señales; límite por origen en el servidor

**Regla.** La casilla «No soy un programa automático» (en los datos), el campo trampa fuera de pantalla y el tiempo de llenado (en meta) viajan como señales que el servidor pondera; nunca acertijos visuales ni reconocimiento de imágenes. El límite de peticiones (FRM-33) se endurece poco a poco antes de cortar y sus cifras no se publican.

**Por qué.** Un captcha visual excluye; un límite publicado se calibra desde fuera.

**Nivel.** RECOMENDADO · **Origen.** A FRM-71; A FRM-72; A FRM-74; B FRM-SEG-01; B FRM-SEG-03; B FRM-SEG-04; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 01-por-pasos: límite; validar.mjs señales

### FRM-59 · Cero valores fijos en el código

**Regla.** Dominio, destino del envío, proveedor del mapa, catálogos, límites, mensajes y plazos viven en configuración (FORMKIT_CONFIG, FORMKIT_OPCIONES, FORMKIT_CATALOGOS, validaciones.config.js). Si al cambiar de dominio hay que tocar código fuente, el diseño está mal.

**Por qué.** Un valor escrito en el código se despliega mal en el siguiente ambiente.

**Nivel.** BASE · **Origen.** A FRM-83; norma 1.6; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** revisión de código; plantillas: configuracion-*.js; 08: ni el núcleo ni los módulos escriben una dirección (A1-12)

## 10. Móvil y escritorio

### FRM-60 · Móvil primero: el CSS parte del teléfono y sólo crece

**Regla.** Las hojas se escriben para el ancho más angosto y las adaptaciones usan únicamente min-width en los tres puntos de corte (560, 760 y 1024 px, declarados en tokens.css). Nunca max-width.

**Por qué.** Un diseño de escritorio recortado para el teléfono deja objetivos pequeños y textos que desbordan.

**Nivel.** BASE · **Origen.** encargo 4 · *decisión del encargo*

**Verificación.** auditor-css A11 (sólo min-width y puntos declarados)

### FRM-61 · Sin desplazamiento horizontal de 320 a 1920 px

**Regla.** Toda página del paquete se verifica en 320, 360, 390, 768, 1024, 1280 y 1920 px sin desplazamiento horizontal ni contenido cortado; sólo tablas, código y mapas pueden ser más anchos, dentro de su propio contenedor con desplazamiento.

**Por qué.** Un desplazamiento lateral en el teléfono esconde el botón de enviar.

**Nivel.** BASE · **Origen.** encargo 4; B FRM-A11Y-05 · *decisión del encargo*

**Verificación.** 03-anchos.prueba.mjs

### FRM-62 · Todo lo que se toca mide al menos 44 px con puntero táctil

**Regla.** Botones, enlaces de acción, opciones, pestañas y controles miden al menos 44 px con puntero táctil, sea cual sea el ancho de la pantalla; los enlaces dentro de texto corrido cumplen 24 px con espacio alrededor. Incluye los botones de acercar y alejar del mapa; la prueba de anchos no exime enlaces ni pestañas, sólo los enlaces dentro de texto corrido.

**Por qué.** El dedo no acierta a 32 px; errar un botón en la calle es abandonar.

**Nivel.** BASE · **Origen.** A FRM-46; B FRM-A11Y-02; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 03-anchos.prueba.mjs: objetivos táctiles (320–768); 03-anchos: enlaces y pestañas (B1-03)

### FRM-63 · Teclado adecuado, zoom permitido, áreas seguras y alto dinámico

**Regla.** Cada campo declara inputmode y type para el teclado correcto; el viewport nunca bloquea el zoom; los bloques fijos respetan env(safe-area-inset-*); los altos que dependen de la pantalla usan dvh o clamp.

**Por qué.** Un teclado alfabético para un CP, un zoom bloqueado o una barra bajo la muesca del teléfono son fricciones que se suman.

**Nivel.** BASE · **Origen.** encargo 4 · *decisión del encargo*

**Verificación.** auditar-campos.mjs D4; tokens.css --safe-*; base.css

### FRM-64 · Mismo comportamiento en teléfono y escritorio; los perfiles se prueban por separado

**Regla.** Toda prueba de flujo corre en un perfil móvil táctil (390 px) y en uno de escritorio (1280 px). La ficha de cada módulo dice cómo se comporta en cada uno. Ningún bloque se cierra sin la casilla «Verificado en móvil y en escritorio».

**Por qué.** Lo que funciona con ratón falla con dedo y viceversa; comprobarlo al final cuesta el doble.

**Nivel.** BASE · **Origen.** encargo 4; encargo 9 · *decisión del encargo*

**Verificación.** 01-por-pasos y 02-una-pagina en PERFILES; docs/08

### FRM-65 · Movimiento reducido, alto contraste forzado e impresión

**Regla.** Con prefers-reduced-motion no hay transiciones ni animaciones; con forced-colors los bordes y el foco se conservan; la hoja de impresión oculta lo interactivo y muestra el acuse completo.

**Por qué.** Una animación puede marear; el modo de alto contraste borra lo que sólo era color de fondo.

**Nivel.** BASE · **Origen.** A FRM-48; B FRM-A11Y-04 · *decisión heredada*

**Verificación.** 03-anchos: movimiento reducido; nucleo.css adaptaciones

### FRM-85 · Cada imagen pesa lo que se muestra

**Regla.** Una imagen del paquete se guarda a lo más al doble del tamaño en que se muestra (para pantallas de alta densidad) y su <img> lleva width y height con su tamaño real, para que la página no salte al cargar. El logotipo, por ejemplo, se muestra a 48 px de alto y se guarda a 96.

**Por qué.** Una imagen de miles de píxeles que se ve a 200 se descarga entera en cada pantalla, también en el teléfono con red limitada.

**Nivel.** RECOMENDADO · **Origen.** P130 (proyecto de acreditaciones, 18 oct 2026); auditoría del estándar, 18 oct 2026 · *mejor práctica adicional*

**Verificación.** 06: tamaño del logotipo y de su <img> (P130)

### FRM-87 · Presupuesto de peso y velocidad; en producción, los archivos del estándar juntos

**Regla.** En producción, las hojas y los guiones del estándar que carga una página van juntos en un archivo de cada uno, sin comentarios (herramientas/juntar.mjs; las plantillas, en dist/plantillas/). Cada página, en un teléfono sin caché y con el texto comprimido, descarga a lo más 300 KB en 20 archivos o menos y queda lista en 5 s o menos con 4G lenta y en 12 s o menos con 3G, con el procesador cuatro veces más lento.

**Por qué.** Quien hace un trámite desde el teléfono con datos móviles espera cada archivo por separado: con sus 43 archivos sueltos, la plantilla por pasos tardaba 18.8 s con 3G; juntos y sin comentarios son 15 archivos y 266 KB.

**Nivel.** BASE · **Origen.** decisión de la Secretaría, 20 oct 2026: presupuesto por plantilla y dist en producción; auditoría del estándar, 19 oct 2026 · *mejor práctica adicional*

**Verificación.** presupuesto.mjs --sin-tiempos en npm run verificar (peso, archivos y funcionamiento); npm run presupuesto en cada versión (tiempos)

## 11. Hojas de estilo y código

### FRM-66 · Orden fijo de bloques en toda hoja

**Regla.** Cada hoja declara sus bloques con /* @bloque nombre */ en el orden variables → reinicio → estructura → componentes → estados → utilidades → adaptaciones; una regla nueva va en su bloque, nunca al final. Los módulos declaran componentes → estados → adaptaciones.

**Por qué.** Añadir al final es lo que produce selectores duplicados que el navegador no avisa.

**Nivel.** BASE · **Origen.** A FRM-85; B FRM-STY-05; norma 8.3 · *decisión heredada*

**Verificación.** auditor-css A13

### FRM-67 · Ningún color ni longitud literal fuera de tokens.css

**Regla.** Colores sólo como var(--token) definidos en :root de tokens.css; longitudes, radios, trazos, duraciones e interlineados sólo desde tokens. La guía visual puede definir variables propias con prefijo --guia-, declaradas en la configuración del auditor.

**Por qué.** Un #9D2148 suelto se convierte en tres guindas distintos en seis meses.

**Nivel.** BASE · **Origen.** A FRM-86; B FRM-STY-01 · *decisión heredada*

**Verificación.** auditor-css A04, A05, A06, A15

### FRM-68 · Un selector, una declaración; sin !important; sin id; dos niveles como máximo

**Regla.** Cada selector se declara una vez por contexto (las excepciones deliberadas llevan comentario); una propiedad aparece una vez por regla; !important sólo en prefers-reduced-motion; nada se estiliza por id; las cadenas no pasan de dos niveles; los estados se leen de atributos ([aria-invalid], [aria-pressed], :checked), nunca de clases .activo.

**Por qué.** La especificidad acumulada obliga a !important, y !important obliga a más !important.

**Nivel.** BASE · **Origen.** A FRM-88; B FRM-STY-02; B FRM-STY-03; B FRM-STY-06 · *decisión heredada*

**Verificación.** auditor-css A01, A02, A03, A07, A08, A10

### FRM-69 · [hidden] se oculta sin !important y nada lo pisa

**Regla.** [hidden]{display:none} va al final del núcleo sin !important (decisión C9). Todo módulo que declare display en un elemento que puede ocultarse usa .clase:not([hidden]).

**Por qué.** Un display:flex posterior deja visible lo oculto y el formulario envía o valida lo que no debía verse.

**Nivel.** BASE · **Origen.** A FRM-88; C9 · *decisión heredada*

**Verificación.** 03-anchos.prueba.mjs: todo [hidden] se ve como display:none

### FRM-70 · Sin manejadores en línea, sin estilos en línea, sin código zombi

**Regla.** Los eventos se registran por delegación en el código; el HTML no lleva onclick, style ni un <script> con código dentro de la página: la política de seguridad estricta que pide el SIA los bloquea, y la configuración de cada página va en su propio archivo .js. Toda clase y variable declarada se usa en algún HTML o script del paquete.

**Por qué.** Un onclick en el HTML no se puede probar ni auditar; una clase sin uso es una promesa que nadie cumple.

**Nivel.** BASE · **Origen.** A FRM-89; A FRM-90; B FRM-STY-07; auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** auditor-css A09, A14, A16; revisión; 08: plantillas, ejemplos y guías sin guiones, estilos ni manejadores en el HTML (B9-01); comprobar-formulario.mjs, para el formulario de un proyecto

### FRM-71 · Núcleo obligatorio y módulos independientes con manifiesto

**Regla.** El núcleo (tokens, base, nucleo, validaciones.config, iconos, formkit.core) va siempre; cada módulo vive en su carpeta con su CSS y su JS, declara en codigo/manifiesto.json nivel, propósito, cuándo, cuándo no, dependencias, accesibilidad y comportamiento en teléfono y escritorio, y se activa solo si el formulario contiene su selector. Los módulos de ámbito documento se inician una sola vez aunque la página tenga varios formularios. Cada formulario se inicia una sola vez: una segunda llamada a FormKit.iniciar le suma sus opciones y devuelve la misma instancia. Un módulo que también sirve sin formulario (tabla, visor, estado) se inicia solo al cargar la página. Cada módulo arranca por su cuenta: si uno falla, los demás y el formulario siguen, y la consola dice cuál. Un módulo también se activa si su selector está en la plantilla de una fila repetible, y prepara los campos de cada fila que se agrega (evento formkit:fila). Cada formulario lleva en el HTML el aviso «La página no terminó de cargar» ([data-carga-pendiente]), que el núcleo oculta al arrancar (por pasos, el módulo de pasos al mostrar el primero); en una página, el botón de enviar es type="button": sin el núcleo no envía nada. La construcción se detiene si una carpeta de codigo/modulos no está en el manifiesto o lleva un archivo que el manifiesto no declara, y la verificación revisa lo derivado (dist, esquemas, artefacto) sin reescribirlo: si algo se atrasó, falla y dice qué.

**Por qué.** Un paquete monolítico se copia entero o no se copia; un módulo sin ficha se usa mal.

**Nivel.** BASE · **Origen.** C1; encargo 7; P110 (proyecto de acreditaciones, 17 oct 2026); P111 (proyecto de acreditaciones, 17 oct 2026); auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** 06-servidor: manifiesto; 04-modulos: varios formularios en una página; 08: módulo que falla, aviso de carga y filas agregadas (B5-03, B5-04, F2-09); construir.mjs --comprobar en npm run verificar; 08: derivado atrasado y archivo de más (A3-01, A3-03)

### FRM-72 · Iconografía: un solo sprite SVG, catálogo cerrado

**Regla.** Los iconos viven en codigo/iconos/sprite.svg (30 símbolos), se inyectan una vez por página y heredan el color del texto. El decorativo lleva aria-hidden; el que comunica va junto a texto; sólo «cerrar», «buscar», «ayuda», «quitar» o «eliminar» en una fila y los enlaces a redes sociales pueden ir solos, siempre con nombre accesible. Un icono significa siempre lo mismo. Las marcas de redes sociales van rellenas, como las publica cada red.

**Por qué.** Iconos de tres fuentes distintas se ven distintos y pesan; un icono sin nombre es mudo.

**Nivel.** BASE · **Origen.** encargo 5.4; redes sociales (la Secretaría, 14 oct 2026); auditoría del estándar, 18 oct 2026 · *decisión del encargo*

**Verificación.** guía: catálogo de iconos; 03-anchos: nombres

## 12. Textos y pendientes visibles

### FRM-73 · Registro institucional claro: frases cortas, voz activa, sin siglas sin explicar

**Regla.** Los textos del formulario hablan a la persona de tú por omisión, con oraciones cortas; un formulario que habla de usted lo hace en todos sus textos, sin mezclar (los mensajes se cambian en la configuración, FRM-11). El nombre de la institución se escribe completo la primera vez y las acciones se le atribuyen («la Secretaría»). Ningún texto habla en «nosotros» («Recibimos», «no podemos», «Cuéntanos»): las acciones son de «la Secretaría» o se dicen de forma impersonal («Tu solicitud se recibió», «se toman las coordenadas»), y los mensajes con dato variable no fijan el género («según la CURP», no «tomado de la CURP»). En los textos de la pantalla «solo» va sin tilde, como pide la ortografía vigente.

**Por qué.** Un formulario que no se entiende se llena mal o no se llena.

**Nivel.** BASE · **Origen.** A FRM-92; B FRM-TXT-04; auditoría del estándar, 18 oct 2026; decisión de la Secretaría, 2 dic 2026: reglas de interfaz aprendidas en los sistemas de captura interna · *decisión heredada*

**Verificación.** revisión editorial (no automatizable); 08: textos sin «nosotros» (C5-03, C5-07); 07: ningún mensaje de pantalla dice «sólo» (1.8)

### FRM-74 · Lo que no se dice, no se promete

**Regla.** No se anuncian plazos, correos automáticos ni seguimientos que el sistema no cumpla. El acuse dice sólo lo que ocurrirá.

**Por qué.** Una promesa incumplida en pantalla se convierte en queja.

**Nivel.** BASE · **Origen.** A FRM-93; B FRM-TXT-01 · *decisión heredada*

**Verificación.** revisión de contenido

### FRM-75 · Lo pendiente se ve, con rótulo «Pendiente» en el HTML

**Regla.** Todo dato no resuelto (horario, fundamento, teléfono) se muestra con la clase .pendiente y la palabra «Pendiente:» escrita en el HTML, nunca sólo en CSS, para que el lector de pantalla la lea.

**Por qué.** Un hueco invisible llega a producción como si estuviera resuelto.

**Nivel.** BASE · **Origen.** A FRM-95; B FRM-TXT-02; C11 · *decisión heredada*

**Verificación.** guía: pendiente; revisión

### FRM-76 · Datos de ejemplo siempre ficticios y legibles

**Regla.** Nombres, correos, teléfonos, folios y catálogos de muestra son inequívocamente falsos (ejemplo.local, teléfonos de ceros, «Fulana de Tal»), marcados como ficticios, y legibles para que no parezcan un error del sistema. Mientras un catálogo diga es_ficticio: true, una página que no se presente como de pruebas (franja .entorno-pruebas) lo avisa en la consola.

**Por qué.** Un dato creíble en una base de pruebas termina en una captura o en producción y ya no se distingue.

**Nivel.** BASE · **Origen.** norma 3; encargo; auditoría del estándar, 19 oct 2026 · *decisión del encargo*

**Verificación.** catálogo cdmx-ejemplo.js es_ficticio; 06: catálogo completo (D1-05); 08: catálogos marcados, franja de pruebas y teléfonos de ceros en las muestras (A1-12); 08: aviso del catálogo de ejemplo (D3-01)

### FRM-86 · El límite de 70 caracteres es del texto corrido; la bajada y las líneas de datos ocupan su tarjeta

**Regla.** Sólo el texto corrido (varios párrafos que se leen de seguido) se limita a 70 caracteres por renglón, con .texto-corrido. La bajada del título y la ayuda de bloque ocupan el ancho de su tarjeta: una oración no pasa al segundo renglón si sobra espacio. Una línea de datos (folio · fechas · estado) va en .linea-datos con cada dato en .linea-datos-item, que no se parte: si no cabe, pasa completo al renglón siguiente.

**Por qué.** Una bajada de una oración partida en dos, o un dato cortado a la mitad («Recibida el 17 / de octubre»), se leen como dos cosas distintas.

**Nivel.** RECOMENDADO · **Origen.** P134 (proyecto de acreditaciones, 18 oct 2026) · *mejor práctica adicional*

**Verificación.** guía: resultado y sí y no; 07: bajada, ayuda de bloque y línea de datos (P134)

## 13. Bibliotecas, tipografías y verificación

### FRM-77 · Todo se sirve desde el propio servidor

**Regla.** Tipografías, CSS, JS, iconos, Leaflet, leaflet-gesture-handling y pdf.js se sirven desde el propio servidor; ninguna página pide nada a un tercero salvo el mapa base declarado en configuración.

**Por qué.** Un recurso externo bloqueado por política de red deja la página rota; además filtra la IP de la persona.

**Nivel.** BASE · **Origen.** A FRM-96; B FRM-LIB-01; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 03-anchos: nada se pide a un tercero

### FRM-78 · Cabin 600/700 para títulos y Roboto 400/500/700 para el cuerpo, autoalojadas con licencia

**Regla.** Las tipografías se incluyen en codigo/fuentes con su licencia (OFL) y sólo los pesos declarados en tokens.css (decisión C12).

**Por qué.** Una tipografía desde Google Fonts es una petición a un tercero; pesos de más son kilobytes de más.

**Nivel.** BASE · **Origen.** A FRM-97; C12; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** 06-servidor: tipografías; 03-anchos: las tipografías cargan

### FRM-79 · Cada biblioteca con versión exacta, licencia y suma de verificación

**Regla.** vendor/MANIFIESTO.json registra Leaflet, leaflet-gesture-handling, pdf.js y axe-core con versión, licencia y SHA-256; herramientas/vendor.mjs --verificar lo comprueba. Lo que una biblioteca hace mal y el estándar rodea en su código lleva en el comentario su clave (RODEO-01…) y su fila en docs/07, sección 5: biblioteca y versión, qué falla, dónde está el rodeo y cuándo se quita; herramientas/rodeos.mjs exige que coincidan.

**Por qué.** Una biblioteca sin suma puede cambiar sin que nadie lo note.

**Nivel.** BASE · **Origen.** A FRM-98; B FRM-LIB-02; auditoría del estándar, 18 oct 2026; auditoría del estándar, 19 oct 2026 · *decisión heredada*

**Verificación.** 06-servidor: bibliotecas coinciden con el manifiesto; rodeos.mjs en npm run verificar (06: G2-01)

### FRM-80 · Lo que sólo sirve para verificar no viaja al sitio

**Regla.** Playwright y axe-core son devDependencies; el código del estándar no tiene dependencias. axe-core, Playwright, pruebas/, herramientas/ y node_modules no se copian al sitio.

**Por qué.** Una herramienta de pruebas en producción es superficie de ataque y peso.

**Nivel.** BASE · **Origen.** A FRM-99; auditoría del estándar, 18 oct 2026 · *decisión heredada*

**Verificación.** package.json; construir.mjs --zip

### FRM-81 · Ningún bloque se cierra sin verificación con evidencia

**Regla.** Antes de liberar: npm run verificar en verde (auditor, contraste, campos, bibliotecas y sus rodeos, documentos y derivados al día, presupuesto de peso, pruebas en dos perfiles y siete anchos, axe-core), que también corre solo antes de cada commit (gancho .githooks) y con cada subida a GitHub; en cada versión, npm run presupuesto (tiempos con red lenta) y npm run mutaciones (cada corrección protegida la detecta su prueba); el formulario de un proyecto, con herramientas/comprobar-formulario.mjs; capturas en verificacion/capturas; recorrido con teclado y lector de pantalla real; prueba en un iPhone y un Android reales con red limitada; casilla «Verificado en móvil y en escritorio». Lo que no pudo comprobarse se escribe.

**Por qué.** «Se ve bien» sin evidencia no es verificación; lo que no se escribe se olvida.

**Nivel.** BASE · **Origen.** B FRM-MET-02; encargo 9; decisión de la Secretaría, 20 oct 2026: las pruebas corren solas en GitHub y en la computadora antes de guardar · *decisión del encargo*

**Verificación.** herramientas/verificar.mjs; .githooks/pre-commit; .github/workflows/verificar.yml; herramientas/mutaciones.mjs; docs/08-verificacion-y-cierre.md

