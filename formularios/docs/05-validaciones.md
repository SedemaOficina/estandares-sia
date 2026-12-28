# 05 · Validaciones

Qué se valida, cuándo, con qué mensaje y dónde vive la regla. Fuente única: `codigo/js/validaciones.config.js` (la usan el navegador y el servidor). Las pruebas interactivas están en el «Probador de validaciones» de la guía visual.

## 1. Principios

1. **Un solo archivo de reglas.** Patrones, límites, mensajes y cruzadas viven en `validaciones.config.js`. El HTML sólo declara qué campo usa qué formato (`data-formato`) y sus límites (`min`, `max`, `minlength`, `maxlength`, `step`). Ni el HTML ni los módulos escriben mensajes (salvo los avisos para quien programa, en la consola, y los rechazos técnicos de un envío mal formado en el servidor, que el navegador nunca produce).
2. **Se rechaza sólo lo inválido con certeza.** Un nombre con apóstrofe, un teléfono con espacios, un correo con mayúsculas se **normalizan**, no se rechazan. La regla distingue «esto no puede ser un dato válido» de «esto no es como yo lo escribiría».
3. **El momento (decisión C5).** El error aparece al salir del campo sólo si la persona escribió algo; una vez marcado, se recalcula en cada tecla y desaparece en cuanto el valor es válido; salir de un campo intacto no produce error; «Continuar» y «Enviar» validan todo lo visible y activo, muestran el resumen con foco y enlaces, y no avanzan con pendientes.
4. **El mensaje dice qué hacer, con ejemplo.** Nunca «Campo inválido».
5. **El navegador ayuda; el servidor defiende** con las mismas reglas (`codigo/servidor/validar.mjs` + esquema derivado del HTML).
6. **Lo oculto no se valida ni viaja.** Un bloque `data-si` cuya condición no se cumple no cuenta; el servidor descarta con señal lo que llegue de él.

## 2. Formatos (`data-formato`)

| Formato | Qué exige | Normaliza | Mensaje de ejemplo | Teclado (`inputmode`) |
|---|---|---|---|---|
| `nombre` | Sólo letras (con acentos y ñ), espacios, apóstrofe, guion y punto; hasta `maxlength` (80) | Recorta espacios; el apóstrofo tipográfico (’ ‘ ʼ, el del teclado del iPhone) pasa a apóstrofe simple: «D’Angelo» → «D'Angelo» | Escribe sólo letras, espacios, apóstrofe, guion o punto. Ejemplo: María José | text |
| `correo` | Una sola `@` con texto a ambos lados; sin espacios; antes de la arroba, sin comas ni signos que un correo no lleva y sin un punto al principio, al final o dos seguidos; después, nombres separados por un punto (sin puntos seguidos) y al final al menos dos letras; hasta 120 | Minúsculas y recorta los extremos; un espacio dentro **no** se quita en silencio: se pide quitarlo | El correo necesita una sola arroba… Ejemplo: nombre@dominio.mx · El correo no lleva espacios: revísalo y quítalos · Revisa lo que va antes (o después) de la arroba… **Sugiere sin bloquear** ante dominios a una letra de los frecuentes («¿Quisiste escribir …@gmail.com?») | email |
| `telefono` | Exactamente 10 dígitos | Quita espacios, guiones, paréntesis y lo que ya no forma parte del número: la lada del país (+52 / 52), el 1 de los celulares («+52 1 55…») y el 044, 045 o 01 de antes; diez dígitos se dejan como están aunque empiecen con 52; los dígitos de ancho completo cuentan como dígitos | Escribe 10 dígitos, sin lada internacional. Ejemplo: 5512345678. *Regla de México; confirmar con el plan de numeración vigente [Fuente: __]* | tel |
| `cp` | 5 dígitos; si hay ámbito configurado, dentro del rango | Sólo dígitos; **se conserva como texto** | El código postal lleva 5 dígitos. Ejemplo: 01000 · Ese código postal no es de la Ciudad de México: van del 01000 al 16999 | numeric |
| `curp` | 18 caracteres; estructura `AAAA######HAAAAA##`; fecha real en posiciones 5–10 y no futura; entidad válida en 12–13; dígito verificador (activable) *[estructura y algoritmo a confirmar con RENAPO: Fuente: __]* | Mayúsculas, sin acentos ni espacios | La CURP tiene 18 caracteres; escribiste 17 · La fecha dentro de la CURP no es una fecha real · El último carácter no coincide con el resto | text |
| `rfc` | 12 (moral) o 13 (física) caracteres; fecha real *[estructura a confirmar con el SAT: Fuente: __]* | Mayúsculas, sin acentos (la Ñ se conserva), sin espacios ni guiones | El RFC lleva 3 o 4 letras, 6 dígitos de fecha y 3 caracteres finales. Ejemplo: XAXX010101000 | text |
| `numero` | Número entero o decimal; `min`, `max`, `step` del campo (el paso cuenta desde el mínimo y admite decimales: `step="0.5"`); `data-min-segun`/`data-max-segun` para un límite que depende de otra respuesta. Una coma que agrupa miles (1,500 · 12,345.50) no se adivina: se pide escribir el número sin comas | Coma decimal → punto (12,5 → 12.5) | Escribe el número sin comas, por ejemplo 1500 · Escribe sólo números; para decimales usa punto · El valor máximo es 20 · Usa múltiplos de 0.5 · Escribe un número entero, sin decimales | decimal |
| `fecha` | Fecha existente; `min`/`max`; `data-no-futura` = máximo hoy, calculado al momento; si ningún límite lo dice, año de 1900 a 2100 | Se guarda como AAAA-MM-DD; escrita día/mes/año (en un campo de texto o en el servidor) se convierte. La persona la ve día/mes/año en la revisión y en los anuncios | Escribe una fecha real como día/mes/año. Ejemplo: 15/03/2026 · La fecha no puede ser posterior a hoy | numeric |
| `fecha-dma` | Fecha real escrita día/mes/año (23/07/1985, también con guiones, puntos, espacios, los ocho dígitos juntos o AAAA-MM-DD del autocompletado, que al pegarse se pasa a día/mes/año); año de 1900 a 2100 si ningún otro límite lo dice; `data-no-futura` = máximo hoy, calculado al momento (después de medianoche, «Hoy» es el día nuevo); «Hoy» escribe la fecha en día/mes/año. Para la fecha de nacimiento, sin calendario; la escritura se acomoda sola (módulo `fecha`). Más de 20 caracteres no es una fecha | Queda como DD/MM/AAAA | Escribe una fecha real como día/mes/año. Ejemplo: 23/07/1985 · Con el año de dos cifras («23/07/85»): Revisa el año: escribe los cuatro dígitos… · La fecha no puede ser posterior a hoy | numeric |
| `hora` | HH:MM de 24 horas | Recorta | Escribe la hora en formato de 24 horas, HH:MM. Ejemplo: 14:30 | numeric |
| `texto` | `minlength`/`maxlength`; con `data-legible`, forma de texto (vocales, palabras, sin tecleo al azar) | Quita caracteres de control e invisibles (espacio de ancho cero), colapsa espacios | Escribe al menos 40 caracteres; van 12 · Descríbelo con tus palabras, en una o dos frases completas | text |
| `coordenadas` | «lat,lon» dentro de rango y del ámbito configurado | Sin espacios | Escribe latitud y longitud separadas por coma. Ejemplo: 19.4326,-99.1332 | decimal |
| `folio` | Letras, números y guiones; hasta 40 | Mayúsculas, sin espacios | Escribe el folio tal como aparece en tu acuse | text |
| `folio-fiscal` | Folio fiscal (UUID) de una factura: 32 dígitos hexadecimales en grupos 8-4-4-4-12 (36 caracteres). Comprueba la forma, no que la factura exista | Mayúsculas y con guiones; acepta minúsculas, sin guiones o con espacios alrededor | El folio fiscal tiene 36 caracteres: números y letras de la A a la F, en grupos de 8, 4, 4, 4 y 12 separados por guiones. Cópialo como aparece en la factura | text |
| `palabra` | La palabra de `data-palabra`, para confirmar por escrito algo que no se deshace (módulo `modal`, `docs/06`). Siempre obligatoria | Mayúsculas, sin espacios alrededor | Escribe CANCELAR para confirmar. | text |
| `codigo-correo` | 6 números | Quita espacios y guiones | El código tiene 6 números. Escríbelo como llegó en el correo. | numeric |
| `contrasena` | Longitud mínima (12 por omisión); sin máximo restrictivo; no bloquea pegar | Ninguna | La contraseña necesita al menos 12 caracteres. Una frase larga es más segura… | text |

Los campos sin `data-formato` se validan por obligatoriedad, longitud y, en opciones, pertenencia a la lista (`soloLista`), mínimo y máximo de opciones.

**Lo pegado se limpia antes de medir el largo.** En `curp`, `rfc`, `folio-fiscal` y `fecha-dma`, lo que se pega pasa por `limpiaPegado` del formato (sin espacios, guiones ni puntos; la fecha `AAAA-MM-DD` o `DD-MM-AAAA`, con o sin espacios, queda como `DD/MM/AAAA`) y sólo después se aplica `maxlength`. Así « PUEF 900515-HDFRJL04 » cabe en 18 y « 2026 - 10 - 21 » no se convierte en otra fecha. Un formato propio puede declarar su `limpiaPegado`; los demás campos pegan como siempre.

**La lista con opción de escribir valida su formato.** Un combo `data-libre` (o cerrado sin catálogo) con `data-formato` valida lo escrito con ese formato, como cualquier campo de texto; el servidor ya lo hacía. Mientras lo escrito no coincide con ninguna opción, su última fila es «Usar «…» (no está en la lista)», elegible y contada en el anuncio de resultados.

## 3. Validaciones cruzadas (`data-cruzada` + `data-cruzada-campos`)

Se evalúan cuando todos sus campos tienen valor; marcan el campo que las lleva **y** el otro, y liberan ambos al corregir. `data-cruzada-nivel="advertencia"` informa en ámbar sin bloquear.

| Clave | Campos (roles) | Bloquea por omisión | Qué comprueba |
|---|---|---|---|
| `curp-fecha` | `curp`, `fecha` | sí | La fecha de nacimiento coincide con la contenida en la CURP (posiciones 5–10); la fecha puede ser AAAA-MM-DD o día/mes/año. `curp-fecha-dma` es el mismo cruce con otro nombre. |
| `curp-sexo` | `curp`, `sexo` | no | El sexo declarado coincide con la posición 11. |
| `curp-entidad` | `curp`, `entidad` | no | La entidad de nacimiento coincide con las posiciones 12–13. |
| `curp-nombre` | `curp`, `nombre`, `primer` | sí | Las letras 1, 2, 4, 14 y 16 corresponden al nombre y al primer apellido: sin partículas (DE, DEL, LA, LOS, Y, MC, VAN…), con el segundo nombre si el primero es MARÍA o JOSÉ, la Ñ como X y la segunda letra en X si las cuatro primeras forman una palabra altisonante *[reglas de formación de RENAPO, simplificadas; a confirmar: Fuente: __]*. |
| `curp-segundo-apellido` | `curp`, `segundo` (opcional) | sí | Las letras 3 y 15 corresponden al segundo apellido; sin segundo apellido, la CURP lleva X en las dos. |
| `rango-fechas` | `inicio`, `fin` | sí | La fecha final no es anterior a la inicial; las fechas pueden ser AAAA-MM-DD o día/mes/año. |
| `rango-horas` | `inicio`, `fin` | sí | La hora final es posterior a la inicial el mismo día. |
| `igual` | `original`, `confirmacion` | sí | Confirmación idéntica (correo, contraseña). |
| `edad` | `fecha` (+ `data-edad-min`/`data-edad-max`) | sí | Edad calculada dentro del rango que exige el formulario; la fecha puede ser AAAA-MM-DD o día/mes/año. |
| `edad-calculada` | `fecha`, `edad` | sí | La edad es la que sale de la fecha. Va en el campo de edad que se calcula (`data-deriva`), para que el servidor no acepte otra; la fecha que sale de la CURP lleva, a su vez, `curp-fecha`. |
| `cp-colonia` | `cp`, `colonia` (+ `data-catalogo`) | **no** | El CP pertenece a la colonia según el catálogo. El módulo `cascadas` la declara sola. |

Ejemplo: `<div class="campo" data-campo="nac" data-formato="fecha" data-cruzada="curp-fecha" data-cruzada-campos="curp=curp fecha=nac">`.

La CURP contra el nombre se declara en el campo de la CURP: `data-cruzada="curp-nombre curp-segundo-apellido" data-cruzada-campos="curp=curp nombre=nombre primer=apellido_paterno segundo=apellido_materno"` (así lo trae el bloque listo «Datos de identificación»). Comprueba que la CURP y el nombre sean coherentes entre sí, no que la CURP exista ni que sea de quien la escribe. `FORMKIT_VALIDACIONES.prefijoCurp(datos, fecha, sexo, entidad)` arma las primeras 16 posiciones de una CURP coherente, para datos ficticios de prueba.

Al cambiar cualquiera de sus campos (al salir de él o al elegir una opción), la cruzada se vuelve a revisar en los dos: corregir la fecha quita o pone el error de la CURP sin volver a tocarla.

Un formulario agrega cruzadas propias en `FORMKIT_CONFIG.cruzadas.<clave> = { campos: ['rol1', 'rol2'], valida(valores, atributos) { return '' /* o el mensaje */; } }`. Un rol listado en `opcionales: ['rol2']` corre aunque esté vacío (llega como `''`): sirve para exigir algo justo cuando ese dato falta, por ejemplo un motivo cuando no hay apellido materno. El servidor recibe la misma configuración: `validaPayload(payload, esquema, { config: FORMKIT_CONFIG })` (basta lo que cambia; se fusiona con la base). Aplica también el nivel de cada cruzada como el navegador (una que no bloquea, como `curp-sexo`, deja una señal y no rechaza) y las cruzadas dentro de cada fila de un grupo repetible (`personas.#.nac` con `curp=personas.#.curp`).

## 4. Archivos (`ARCHIVOS` en la configuración)

| Regla | Valor por omisión | Cuándo se aplica | Mensaje |
|---|---|---|---|
| Extensiones | jpg, jpeg, png, pdf | Al elegir | ese tipo de archivo no se admite. Los formatos son … |
| Peso por archivo | 8 MB (después de optimizar) | Al elegir / tras optimizar | pesa 12.3 MB y el máximo es 8 MB |
| Peso total | 25 MB | Al elegir | con él se superan los 25 MB en total |
| Número | 5 (`data-max` lo baja) | Al elegir | sólo se admiten 3 archivos · con `data-max="1"`, en singular: sólo se admite un archivo. Con el máximo cargado, «Elegir archivo» se oculta hasta quitar uno |
| Vacío | mínimo 1 byte | Al elegir | el archivo está vacío |
| Duplicado | SHA-256 igual | Tras leer | ya agregaste ese mismo archivo |
| Firma real | primeros bytes por tipo | Tras leer | el contenido del archivo no corresponde a su extensión |
| Foto enorme | más de `optimiza.topePrevio` (4) veces el máximo | Al elegir, sin leerla | pesa 40 MB, demasiado para procesarla (el máximo es 8 MB) |
| PDF con contraseña | diccionario `/Encrypt` en los bytes | Tras leer | el PDF tiene contraseña y nadie podría abrirlo. El servidor repite la revisión con `pdfCifrado(bytes)`, que exporta `validar.mjs` |
| Dimensión mínima | 320 × 240 px | Tras decodificar | la imagen es demasiado pequeña |
| Optimización | lado mayor 2048 px, calidad .82 | Imágenes | «Optimizando…» → «1.2 MB · optimizada» |
| EXIF | `conservarExif: false` (C6) | Imágenes | Fecha y GPS sólo si el formulario lo activa; si no, la foto viaja recodificada o sin metadatos; si no se pueden quitar, se agrega como está |

Lo que se sabe sin leer el archivo se rechaza en el acto (`.arch-rechazo`); lo que exige leerlo queda en la lista con estado de error y motivo. El servidor repite tipo, peso, número y total.

## 5. Mensajes

Los 274 mensajes del núcleo viven en `mensajes` dentro de `validaciones.config.js`, con marcadores `{etiqueta}`, `{min}`, `{max}`, `{peso}`, etc., también los de cada formato (`fmt…`) y de cada cruzada (`cz…`). Un formulario los ajusta en `FORMKIT_CONFIG.mensajes` sin tocar el archivo, y el servidor recibe los mismos en `validaPayload(…, { mensajes })`. Registro: tuteo, frase corta, qué hacer primero. Un sistema que habla de usted cambia ahí los que se vean; por ejemplo, `FORMKIT_CONFIG.mensajes = { fmtTelefono: 'Escriba 10 dígitos, sin lada internacional.' }`. Formatos y cruzadas leen también de la configuración del formulario el ámbito (`ambito.cp`, `ambito.coordenadas`) y la CURP (`curp.verificarDigito`). También van ahí los títulos del resumen de errores (`resumenUno`, `resumenServidorVarios`…), los de la confirmación (`confirmaNo`, `confirmaIrreversible`…) y los del resultado (`resultadoHora`, `resultadoMotivo`, `resultadoQueSigue`).

## 6. Configuración por formulario (`FORMKIT_CONFIG`)

| Clave | Por omisión | Para qué |
|---|---|---|
| `ambito.cp` | 01000–16999 | Rango de CP admitido y su mensaje; `null` para no acotar. |
| `ambito.coordenadas` | Ciudad de México | Rectángulo envolvente para mapa y coordenadas. |
| `fechas.zonaHoraria` | America/Mexico_City | «Hoy», `data-no-futura` y la hora del acuse, del borrador y del resultado. |
| `fechas.horas24` | true | Reloj de esas fechas: «17 de octubre de 2026 a las 23:27»; con `false`, «11:27 p.m.». |
| `curp.verificarDigito` | true | Dígito verificador de la CURP. |
| `archivos.*` | tabla anterior | Límites, firmas, optimización, EXIF. |
| `borrador` | 14 días, 600 ms, 2.5 s visible | Caducidad, retardo de guardado, duración de «Guardado». |
| `envio.timeoutMs` | 15 000 | Plazo del envío. |
| `acuse.horasVisible` | 24 | Horas en que el acuse (folio y fecha, sin datos de la persona) se vuelve a mostrar si la persona recarga la página. |
| `combo.maxResultados` | 8 | Opciones visibles en el combo. |
| `masUsadas` | 3, 2, 8 | Cuántas opciones van arriba (`max`), desde cuántos usos cuenta una (`minUsos`) y cuántas opciones debe tener la lista (`minOpciones`). |
| `cruzadas` | las de la sección 3 | Cruzadas propias del formulario. |
| `limitesSegun` | vacío | Funciones `(datos) => número` para `data-min-segun`/`data-max-segun`. |
| `chips` | 5, `sia-chips` | Máximo de chips del historial y clave del almacén local (la lista fija no guarda nada). |
| `visor` | pdf.js junto al paquete; fijo desde 1024 px | Dónde está pdf.js (`pdfjs`), desde qué ancho el visor queda fijo junto a la revisión (`fijoDesde`) y la espera para repintar (`retardoMs`). |
| `mapa` | sin teselas | `teselas` (dirección de las teselas, con {z}/{x}/{y}), `atribucion` (crédito que se muestra en el mapa), `centro` ([lat, lon]), `zoom`, `gestos` (dirección del complemento de gestos) y `aproximadaM` (desde cuántos metros de imprecisión «Usar mi ubicación» avisa que es aproximada; 100). |
| `mensajes` | todos los textos de `validaciones.config.js` | Cualquier mensaje, también los de formatos y cruzadas. |

## 7. En el servidor

```sh
node herramientas/esquema-desde-html.mjs codigo/plantillas/por-pasos.html esquema.json
node codigo/servidor/validar.mjs esquema.json payload.json
```

El esquema se toma sólo de lo que está dentro de los `<form>` de la página; sin `<form>`, de toda la página (fragmentos de prueba).

`validaPayload(payload, esquema, { catalogos, auxiliares, limitesSegun, mensajes, config })` devuelve `{ ok, datos (normalizados), errores: [{campo, mensaje}], senales: [] }`. `catalogos` acepta, como el navegador, un arreglo o un objeto `{filas}`; `auxiliares` calcula los datos `data-auxiliar` (el que llega del navegador se rechaza) y `limitesSegun` los límites `data-min-segun`/`data-max-segun`; si falta una función, el servidor lo anota en `senales`. `errores` tiene la forma que el navegador pinta junto a cada campo cuando el servidor rechaza el envío. Rechaza un envío mal formado (sin detener el proceso), los campos no declarados (las claves `__proto__`, `constructor` y `prototype` nunca lo están) y los datos de un tipo distinto al esperado: texto donde va texto, lista sólo en opción múltiple (sin contar repetidas) y el punto del mapa como `{type: "Point", coordinates: [lon, lat]}` con números dentro del ámbito. Aplica obligatoriedad, formato, opciones, condiciones y cruzadas; valida cada fila de un grupo repetible (`grupo.N.campo`) con su patrón y su mínimo y máximo de filas; acepta archivos sólo en campos de archivos activos y busca los obligatorios en `payload.archivos` (no en `datos`, donde no viajan); evalúa las condiciones de todos los bloques que rodean a un campo y toma como vacío lo que está oculto; resuelve `max: 'hoy'` con su propio reloj; degrada a señal las cruzadas de advertencia y los bloques condicionales que llegan con valor. La prueba `04-modulos` comprueba que el esquema coincide con lo que el navegador expone; `06-servidor-y-herramientas` que acepta lo bueno y rechaza lo malo; `01-por-pasos` y `02-una-pagina` pasan por el servidor lo que el navegador realmente envía.

## 8. Lo que estas reglas no resuelven

Verificar que una CURP **exista** (sólo RENAPO), que un correo **reciba** (sólo enviando uno), que un domicilio **sea real** (sólo el catálogo oficial o una visita). El estándar valida forma; la verdad la pone el procedimiento.
