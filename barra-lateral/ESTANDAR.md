# Estándar de barra lateral de navegación SEDEMA · v1.6 (2026-12-24)

Referencia de implementación: `sidebar-sedema.html` (CSS + sprite + motor JS + tabla `MENU`). Se prueba abriéndola en el navegador.
Alcance: escritorio, lado izquierdo; comportamiento en pantallas angostas en §8.

**Cambios v1.6** (autorizado por el responsable, 24/12/2026, en SIGO): en computadora la barra está **abierta y fija**; quien quiere más espacio la contrae con el botón y el sistema recuerda lo que eligió. Contraída, al pasar el ratón se abre **encima** del contenido, sin moverlo. En pantallas angostas empieza contraída. En teléfono no cambia nada (§6, D15).

**Cambios v1.5** (pedido del responsable, 22/12/2026, en SIGO): la barra plegada se abre al pasar el ratón sobre ella y se pliega al salir (`CONFIG.abrirAlPasar`, §6); abierta así, empuja el contenido en vez de taparlo. El botón de plegar se conserva. Con el teclado y en pantallas táctiles no cambia nada.

**Cambios v1.4** (alineación con el Estándar de formularios del SIA 1.8.0, leído de `SedemaOficina/estandares-sia`): las variables de la barra pasan a los tokens de `tokens.css` (`--guinda`, `--gris`, `--foco`, `--r-ctrl`, `--objetivo-min`, `--icono`, `--pend*`…); trazo de íconos de 2 px y clase `.icono`; tipografías autoalojadas (sin CDN, FRM-77); la urgencia pasa de rojo a ámbar + palabra (D14); íconos de navegación como propuesta de ampliación del sprite (D13). Anchos y capa de la barra se proponen como tokens nuevos.

**Cambios v1.3** (conciliación con la barra del personal de acreditaciones 0.107 y las decisiones del responsable, §14): cuenta directa en lugar de panel; tres modos de ventana según perfil de uso; preferencia de plegado por tipo de pantalla; lista en la página bajo 1024 px (se elimina el cajón); foco global azul; insignias con la urgencia dicha en palabras; nombres cortos; ancho 264 px; Ayuda fija; parámetros de altura.
Cambios v1.2: sin tope rígido de ítems, íconos con texto, cabecera, comunicación de cambios. Cambios v1.1: bloque de cuenta.

## 1. Principio

**Una sola barra para todos los proyectos. Lo que cambia por proyecto es la tabla `MENU`, `SESION`/`CONFIG` y el nombre del sistema; nada más.** Si un proyecto necesita otra cosa, se propone como cambio al estándar (§12), no como bifurcación.

## 2. Anatomía (de arriba hacia abajo)

| Zona | Contenido | Regla |
|---|---|---|
| Cabecera | Logotipo SEDEMA + botón Contraer (escritorio) o Menú (angosta) | Logotipo descargado del repositorio oficial, nunca aproximado. Filete inferior guinda 3 px. |
| Sistema | Nombre del sistema (Cabin, guinda) | Una línea. |
| Cuerpo | Grupos → ítems → (un nivel de subítems) | Se desplaza solo; cabecera y pie quedan fijos. |
| Pie | **Cuenta** (§5A) y versión | Filete dorado. Siempre visible. |

## 3. Medidas y tokens

| Token (de `tokens.css` 1.8.0) | Valor | Nota |
|---|---|---|
| `--ancho-barra` / `--ancho-barra-plegada` **(propuestos)** | 264 px / 72 px | No existen en el Estándar; se declaran en `tokens.css`, no en la hoja de la barra. Nombres de ítem ≤3 palabras (D1). |
| `--objetivo-min` | 44 px | Mínimo para **todo** control, también botón de plegar, avatar y barra plegada. |
| `--icono`, `--b-2`, `--r-ctrl` | 20 px, trazo 2 px, 6 px | Trazo y tamaño del Estándar (FRM-72). En v1.3 era 1.8 px. |
| `--sb-arriba`, `--sb-reserva-abajo` | 0 px | Propios de cada proyecto: alto de un aviso o cabecera fija arriba y de un botón flotante abajo. La barra mide `100vh − arriba − reserva`. |
| `--e-3`, `--dur-rapida` | 12 px, .15 s | Relleno y transición. |
| `--z-barra-lateral` **(propuesto)** | 100 | `--z-barra` (40) es de la barra de pasos; no se reutiliza. |
| Texto | Ítem 16 px, subítem 15, grupo 12 px mayúsculas | `--fuente-titulo` (Cabin: sistema, grupos), `--fuente-cuerpo` (Roboto: ítems). |
| Color | `--guinda` `#9D2148`, `--dorado` `#B28E5C`, `--gris` `#55585A`, `--guinda-cl` `#F7F1F3`, `--linea`, `--fondo` | Contrastes: gris/blanco 7.17:1, guinda/blanco 7.65:1, guinda/`--guinda-cl` 6.86:1. |
| Foco | `--foco` `#1A73C7`, `--foco-ancho` 3 px, `--foco-sep` 2 px | Idéntico a v1.3. 4.86:1 sobre blanco, 4.36:1 sobre `--guinda-cl`. No se usa guinda (se confundiría con el activo). |
| Insignias | pendiente: `--pend-txt` `#6B4A00` sobre `--pend-bg` `#FFF3CD` (7.28:1) · atrasado: blanco sobre `--pend` `#8A5200` (6.39:1) | Ámbar = «pendiente del proyecto» en el Estándar. El rojo queda reservado a error y acción destructiva. |

**Integración:** en producción la barra enlaza `tokens.css` y no declara ninguno de estos valores (FRM-67). `sidebar-sedema.html` los copia solo para abrirse sola.

## 4. Contenido: cómo se arma el menú

1. **Grupos con título.** Lo de uso diario primero; **Sistema (Administración, luego Ayuda) siempre al final**. Los nombres de grupo pueden ser del dominio («Trámites», «Capacitación») o genéricos («Trabajo», «Consulta»).
2. **Sin tope rígido de ítems de primer nivel** (NN/g). Dos límites prácticos: lo de uso diario cabe **sin desplazarse** en 768 px de alto, y lo menos importante va **al final** (queda bajo el pliegue). Si un grupo pasa de ~7 ítems, se revisa si son dos.
3. **Nombres de 1–3 palabras, sustantivo primero** («Citas de cotejo», «Asignar grupos»). Si uno no cabe en 264 px, salta a dos líneas; no se ensancha la barra. **El mismo ítem se llama igual y ocupa el mismo lugar para todos los perfiles** (un solo «Grupos»; la pantalla se adapta al perfil, no el nombre).
4. **Un nivel de subítems, no dos** (Apple, GitLab). Subítems sin ícono.
5. **Palabras del usuario,** no de la herramienta. Un ítem = una pantalla.
6. **Ayuda es ítem fijo** en el grupo Sistema de todos los proyectos, con el mismo nombre y posición.
7. **Íconos del sprite estándar:** todo ítem de primer nivel lleva ícono **y texto visible**. El riel de solo íconos lo gobierna §6 (perfil de uso), no el estilo.
8. **Insignias solo para pendientes accionables.** Número en ámbar. Si hay atrasados, la insignia pasa a ámbar fuerte (`--pend`, texto blanco) **y** bajo el nombre aparece la palabra «1 atrasada» (el color nunca lleva solo el mensaje). Los lectores de pantalla oyen «3 por revisar» y «1 atrasada». Las cifras salen de las mismas cuentas que los indicadores de cada pantalla, para que no se desincronicen.
9. **No se duplica el menú** (barra lateral más menú horizontal con las mismas categorías). Si hay cabecera superior, solo lleva utilidades.
10. **Una sola función con una sola tabla** arma el menú en todas las pantallas del proyecto (no HTML a mano por página).

## 5. Revelado progresivo, roles y servidor

- Cada ítem declara `roles`. Lo que la persona no puede usar **no se muestra** (no se deshabilita). Un grupo sin ítems visibles desaparece. Sin sesión, el rol es `publico`.
- **El perfil/rol nunca viaja en la URL.** Sale de la sesión del servidor; un `?perfil=` permite abrir lo de otro perfil con solo editarlo. (Solo se tolera en prototipos sin servidor y se elimina antes de producción.)
- **El servidor entrega el menú permitido y revalida cada ruta.** Ocultar el ítem no es un permiso. Validar solo las escrituras en la base no protege la lectura de pantallas.
- Los enlaces del menú apuntan a la **raíz de cada sección**: el contexto de un registro (folio, curso, tipo) no viaja en ellos.
- La tabla `MENU` es la única fuente (elemento → condición). Si hay etapas o estatus, se agrega la condición a esa tabla y una prueba recorre todos los roles/estatus.

## 5A. Cuenta: iniciar sesión, Mi perfil y Cerrar sesión

Viven **en el pie**, en un solo bloque. Es el único lugar de la pantalla para estas acciones.

**Variante directa (predeterminada, 2 acciones)**, la que implementa la referencia:

| Estado | Lo que se ve |
|---|---|
| **Sin sesión** | Botón guinda «Iniciar sesión» a todo el ancho; el menú muestra solo lo público. |
| **Con sesión** | Avatar (iniciales; ícono de usuario si no hay nombre) + nombre + rol, que es un **enlace a Mi perfil**, y debajo el botón «Cerrar sesión» (neutro, con ícono). |
| **Plegada** | Avatar e ícono de salir, 44 px, con etiqueta emergente. |

Reglas:
1. **Texto completo «Cerrar sesión»,** no «Salir»; **neutro, sin guinda** (guinda ya significa marca y activo). Es botón, no enlace.
2. **Sin correo en pantalla:** el pie muestra nombre y rol; el correo va en la pantalla Mi perfil. El enlace se anuncia como «Mi perfil: …».
3. **Mi perfil** es una pantalla del proyecto (nombre, correo, área, rol, preferencias). La barra solo enlaza.
4. **Cerrar sesión:** consulta `CONFIG.antesDeSalir()`; con cambios sin guardar la pantalla lo avisa y **no se sale en silencio**. Sin cambios, sale de inmediato (sin confirmación). Llama a `CONFIG.alSalir()` para terminar la sesión **en el servidor**; ir a `index.html` no cierra nada. Después se anuncia «Sesión cerrada.» y el foco pasa a «Iniciar sesión».
5. **Avatar:** iniciales con ícono de respaldo. Sin foto (versión posterior).
6. **Iniciar sesión:** en el SIA es una ruta de login con sesión del servidor; en Apps Script la identidad es la cuenta de Google, así que «sin sesión» solo existe si el sistema admite acceso público. Si la sesión caduca, la barra vuelve a ese estado y el siguiente acto de la persona pide iniciar sesión con un aviso que lo diga.
7. **Si el proyecto tiene cabecera superior,** la cuenta va a la derecha de la cabecera (Volue) y el pie queda sin cuenta. No hay dos bloques de cuenta.

**Variante con panel (solo con 3 o más acciones en la cuenta):** el avatar es un botón con `aria-expanded` que abre un panel hacia arriba con nombre, correo, las acciones y «Cerrar sesión». Esc cierra y devuelve el foco; clic fuera o salida del foco también cierran; el panel va **después** del botón en el código para que Tab lo recorra en orden; sin `role="menu"`. El código de esta variante estuvo en v1.2 y no se incluye hasta que un proyecto la necesite.

## 6. Comportamiento: modos de ventana y perfil de uso

Cada proyecto declara en `CONFIG` su **perfil de uso** (`uso`) y el **tipo de cada pantalla** (`tipoPantalla`).

| Ancho | Uso diario (p. ej. personal) | Uso ocasional (p. ej. personas solicitantes) |
|---|---|---|
| **< 1024 px** | Renglón con botón «Menú»; la lista se despliega dentro de la página (§8) | Igual |
| **1024 px hasta `abiertaDesde`** (1280 px por omisión) | Arranca **contraída** (riel de íconos) | Arranca **abierta** y fija |
| **Desde `abiertaDesde`** | Arranca **abierta** y fija; empuja el contenido | Igual |

Son tres estados (`data-sb`): **`expandida`**, abierta y fija; **`colapsada`**, riel de íconos; **`encima`**, contraída y abierta por un momento.

- **Botón de contraer:** cambia entre abierta y contraída en cualquier ancho. Si la barra está abierta por un momento, el botón la deja fija.
- **Preferencia:** lo que la persona elige con el botón **se recuerda siempre**, aparte para pantalla amplia y angosta y por tipo de pantalla (`{bandeja, trabajo, bandeja-angosta, trabajo-angosta}` en `localStorage`, con `try/catch`: en Apps Script puede estar bloqueado y entonces rige el arranque de la tabla). Una barra abierta por la persona no se cierra al cambiar de pantalla.
- **`abiertaDesde`:** cada proyecto lo comprueba con sus tablas y visores más anchos: con la barra abierta, ninguno debe cortarse. En SIGO, las tablas de 27 pantallas se midieron completas a 1280 px con la barra abierta.
- **`pantallasAnchas`:** una pantalla que necesita más espacio (formulario y documento lado a lado, mapa) declara su propio ancho, p. ej. `{ '#/registrar': 1400 }`. Por debajo de ese ancho, al entrar ahí la barra se contrae y al salir vuelve como estaba. No se usa para tablas: esas se corrigen. En SIGO hizo falta en una sola pantalla.
- **Abrir al pasar (`CONFIG.abrirAlPasar`, activo por omisión):** con ratón (`hover: hover` y `pointer: fine`) y desde 1024 px, la barra contraída se abre a los 200 ms de entrar el puntero (cruzarla de prisa no la abre) y se cierra 300 ms después de salir. Va **encima** (264 px, con sombra): el contenido no se mueve, para que la persona no pierda el renglón que estaba leyendo. No cambia la preferencia. Un proyecto la apaga con `abrirAlPasar: false`.
- **Por qué abierta:** con el texto a la vista las opciones y sus pendientes se encuentran sin buscarlos; un menú que aparece y desaparece bajo el ratón mueve la página y no existe en pantallas táctiles.
- Contraída, un ítem con submenú abre la barra **encima** y lo despliega; se cierra con Esc, clic fuera o al cambiar de pantalla. Las etiquetas emergentes aparecen con el puntero y con el foco de teclado (no con clic de ratón).
- **Estado activo, en tres señales a la vez:** barra guinda de 4 px, negritas y fondo tinte `#F7F1F3`.

## 7. Accesibilidad (se verifica, no se supone)

- `<aside aria-label>` + `<nav aria-label="Principal">`; «Saltar al contenido» como primer elemento de la página.
- Ítems = `<a>` (navegan) o `<button aria-expanded aria-controls>` (despliegan). **Sin `role="menu"`.** `aria-current="page"` en el ítem activo y en Mi perfil cuando se está en él.
- Plegada, el texto sigue en la página (recortado a 1 px): el nombre accesible no se pierde.
- Títulos de grupo como `<p>` + `aria-labelledby` en su lista, para no romper la jerarquía de encabezados ni repetir nombres de región (axe *landmark-unique*).
- Foco visible global; **todo objetivo ≥ 44 px**.
- Los desplegables se cierran con Esc y al salir el foco, y no quedan abiertos al navegar. El estado se dice solo con `aria-expanded`, sin textos «mostrar/ocultar».
- Al repintar el menú se conserva el foco del teclado en el mismo ítem.
- `prefers-reduced-motion`: sin transiciones.
- Pruebas obligatorias: solo teclado (Tab, Enter, Esc) y lector de pantalla, en 1280, 1100 y 800 px.

## 8. Pantallas angostas (< 1024 px)

La barra se vuelve un renglón con logotipo y botón «Menú» (`aria-expanded`, `aria-controls`). Al activarlo, el menú y la cuenta se despliegan **dentro de la página**, sin cajón ni velo ni trampa de foco; Esc la cierra y devuelve el foco al botón; elegir un enlace la cierra. No hay etiquetas emergentes. (Decisión D3: más simple y ya probada con axe en acreditaciones.)

## 9. Íconos

El Estándar de formularios fija **un solo sprite, catálogo cerrado** (FRM-72: `codigo/iconos/sprite.svg`, 30 símbolos `i-*`, clase `.icono`, trazo `--b-2` = 2 px, `currentColor`, sin relleno, caja 24×24). La barra usa ese sprite y esa clase.

Ya existen y se usan: `i-ayuda`, `i-cerrar`, `i-abajo` (chevron del submenú), `i-buscar`, `i-ubicacion` (Mapa).

**Propuesta de ampliación del sprite (D13), a presentar como cambio al Estándar:** `i-inicio`, `i-registros`, `i-reportes`, `i-admin`, `i-usuario`, `i-entrar`, `i-salir`, `i-menu`, `i-colapsar`. Los dibujos están en `sidebar-sedema.html` con el mismo trazo; mientras no se aprueben viven ahí y no se copian a otros proyectos. Con la ampliación el sprite pasa de 30 a 39 símbolos y FRM-72 se actualiza.

## 10. Reglas de CSS que cumple (reglas-sedema, interfaz §4)

Un selector, una declaración · orden fijo de bloques (variables → base → estructura → componentes → estados → utilidades → `@media`) · sin `#id` para estilo · sin `!important` salvo `prefers-reduced-motion` · ningún color, tamaño o radio fuera de `:root` · el estado se lee del atributo (`aria-current`, `aria-expanded`, `data-sb`, `data-uso`). **Adoptarlo reemplaza la hoja anterior; no se parcha encima.**

## 11. Adopción en un proyecto

1. Copiar `sidebar-sedema.html` y `assets/logo-sedema-620.png` y apuntar las fuentes a las del Estándar de formularios; borrar la zona DEMO (CSS, selectores y `#demo-ruta`).
2. Editar **solo** `MENU`, `ROLES`, `SESION` (que entrega el servidor), `CONFIG` (`uso`, `abiertaDesde`, `pantallasAnchas`, `tipoPantalla`, URLs, ganchos) y el nombre del sistema.
3. Apps Script: rutas con `#/…` y vistas que se muestran/ocultan, validando el rol en cada `google.script.run`. SIA: rutas reales del frontend.
4. Verificar: cada rol, sin sesión, solo teclado, 1280/1100/800 px, consola sin errores, red limitada.
5. Anotar en `APRENDIZAJES.md` cualquier ajuste que el estándar no cubrió.

**De acreditaciones al estándar (ya incorporado):** modo «encima», preferencia por tipo de pantalla, lista en la página bajo 1024 px, cuenta directa, foco global, parámetros de altura, insignias calculadas con las mismas cuentas que los indicadores.

## 12. Gobierno del estándar

- Versión en el encabezado de este archivo y en el pie de la barra. **Todos los proyectos llevan la misma versión** (reglas-sedema, interfaz §8.6).
- Un cambio al estándar se propone con: quién lo pidió, para qué, qué proyecto lo necesita. Se prueba en la referencia, se sube la versión y se actualizan los proyectos en su siguiente bloque cerrado.
- **Los cambios a la barra se anuncian** (GitLab): notas de versión; si se mueve o renombra un ítem de uso diario, aviso breve en pantalla durante dos versiones.
- Fuente: el repositorio de skills/estándares, no la copia local de cada proyecto.

## 13. Pendientes

| Tema | Qué falta | Recomendación |
|---|---|---|
| Cambios al Estándar de formularios | Presentar: tokens `--ancho-barra`, `--ancho-barra-plegada`, `--z-barra-lateral`; 9 símbolos de navegación en el sprite (FRM-72); mención de la barra en la guía | Hecho el mapeo en v1.4; falta que el responsable del Estándar los apruebe. |
| Contraste de insignias plegadas | Medir ámbar sobre blanco con el borde blanco de 2 px que usa acreditaciones | Medir en pantalla, no estimar. |
| Búsqueda en el menú | ¿Algún sistema excede lo que cabe en 768 px de alto? | Primero ordenar por importancia (§4.2); búsqueda solo si no basta. |
| Cambio de sistema | ¿Conmutador entre sistemas SEDEMA? | Solo si dos o más sistemas comparten usuarios. |
| Tema oscuro | — | No por ahora. |
| Confirmar cada cierre de sesión | Volue lo recomienda siempre; aquí solo con cambios sin guardar (D5) | Revisar si el área maneja datos sensibles en equipos compartidos. |
| Variante de cuenta con panel | Solo si una cuenta llega a 3 o más acciones | Restituir el código de v1.2 en ese momento. |
| Ancho de la barra plegada | 72 px frente a 48–64 px que sugiere UX Planet (68 px en acreditaciones) | Dejar 72 px (objetivo de 44 px + anillo de foco de 5 px + avatar de 40 px); bajar a 64 px solo si un proyecto lo pide. |
| Barra contextual de Administración | Segunda barra o submenú propio con «Volver al menú principal» (UX Planet #2, GitLab) | No ahora: basta el submenú de un nivel. Reevaluar si Administración supera ~7 subítems. |
| Personalización por la persona | Reordenar ítems, ancho arrastrable, fijados (UX Planet #8–9, Apple) | No: choca con «mismo nombre y posición en todos los proyectos». Revisar solo con evidencia de uso. |
| Figma | Conector no instalado en esta sesión | Comparar con los diseños del equipo. |

## 14. Registro de decisiones (responsable del proyecto, 2026-12-16)

| # | Decisión | Motivo |
|---|---|---|
| D1 | Ancho 264 px, nombres de hasta 3 palabras, dos líneas como último recurso | Los 336 px de acreditaciones nacieron de nombres largos; 336 px para todos quita 72 px de contenido en cada proyecto. |
| D2 | Cuenta directa con 2 acciones; panel solo con 3 o más | Un clic menos y sin gestión de foco de panel. |
| D3 | Bajo 1024 px, lista dentro de la página (sin cajón) | Más simple; ya probada con axe en acreditaciones. |
| D4 | ~~Modo según perfil de uso del proyecto (diario: plegada + encima; ocasional: expandida)~~ → sustituida por D15 | NN/g: riel solo para uso diario; evita desborde de tablas entre 1280 y 1440 px. |
| D5 | Confirmación al cerrar sesión solo con cambios sin guardar | Un clic menos; la sesión caduca sola. |
| D6 | Preferencia de plegado por tipo de pantalla (bandeja / trabajo); desde v1.6, en cualquier ancho (D15) | Respeta el uso de cada pantalla; así funciona en acreditaciones. |
| D7 | Avatar con iniciales y ícono de respaldo; sin foto | Identifica sin exponer imágenes ni datos personales. |
| D8 | «Ayuda» fija al final del grupo Sistema en todos los proyectos | Mismo nombre y posición, como pide GitLab. |
| D9 | Foco global azul `#1A73C7` (de acreditaciones), no guinda | El guinda se confundiría con el ítem activo. |
| D10 | ~~Urgencia en rojo de datos~~ → sustituida por D14 | Ver D14. |
| D11 | Sin tope de ítems; lo menos importante al final | NN/g (corrige el tope de 9 de v1.1). |
| D12 | Una persona tiene una sola cuenta y un solo perfil por sistema: no hay selector de cuenta ni de perfil | Lo confirmó el responsable (2026-12-16). Si alguna vez cambia, se abre un bloque nuevo con el perfil activo siempre visible. |
| D13 | Íconos de navegación: se propone ampliar el sprite cerrado del Estándar (30 → 39 símbolos), no crear un segundo sprite | Respeta FRM-72 («un icono significa siempre lo mismo», un solo sprite). Elegido por el responsable 2026-12-16. |
| D14 | Urgencia («atrasada») en ámbar fuerte `--pend` con texto blanco y la palabra bajo el nombre; el rojo se reserva a error y acción destructiva | Coherencia con `tokens.css` (rojo = error). Elegido por el responsable 2026-12-16. Pierde el contraste cromático de una alerta roja; la palabra lo compensa. |
| D15 | Abierta y fija en computadora, con botón para contraerla y preferencia guardada; contraída, se abre encima sin mover el contenido; en pantalla angosta empieza contraída | Lo pidió el responsable al usar SIGO: la barra que se abría al pasar el ratón recorría toda la pantalla. Se sacrifican 192 px de ancho; por eso el botón, la preferencia y el arranque contraído en pantallas angostas. Autorizado el 24/12/2026. |

D1 a D11 fueron elegidas por el responsable el 2026-12-16 (todas con la recomendación propuesta): D1–D8 antes de la conciliación y D9–D11 después, con las fuentes a la vista.

## 15. Fundamento: qué se consultó y qué no

**Lectura directa (2026-12-16):** Apple HIG *Sidebars*; NN/g *Left-Side Vertical Navigation on Desktop* (2021); Volue *User menu* (v2.0.0); GitLab Pajamas *Navigation sidebar* (nov. 2026); y el **inventario real de la barra del personal de acreditaciones 0.107** (commit 6786b52, secciones 1 a 10). **Parcial:** Adrian Roselli (solo comentarios del autor). **Resumen de buscador:** W3C APG, Material 3, SAP. **Texto pegado por el responsable:** UX Planet, «Best UX Practices for Designing a Sidebar» (D. Sergushkin, 23/12/2024; artículo de prácticas de un solo autor, no una norma). **No leídas:** SAP (su servidor rechaza lecturas automáticas) y ALF Design Group (sitio no permitido en la red de la sesión). **Figma:** sin acceso.

| Práctica | Origen | Cómo se aplicó |
|---|---|---|
| Barra vertical izquierda, visible, texto a la izquierda, palabras clave al inicio | NN/g | §2, §4.3 |
| Más de 7–9 categorías es válido; lo menos importante abajo | NN/g | §4.2 |
| No ocultar la navegación tras íconos; riel solo en uso diario | NN/g | §6 |
| No duplicar el menú | NN/g | §4.9 |
| Dos niveles; nombres de 1–2 palabras; mismo nombre y posición entre contextos | GitLab | §4.3–4.4 |
| Barra oculta bajo cierto ancho y abierta sobre el contenido; preferencia guardada | GitLab | §6, §8 |
| Anunciar los cambios de navegación | GitLab | §12 |
| Avatar en el pie con nombre; salida visible; con cabecera, avatar a la derecha | Volue | §5A |
| Máximo dos niveles; no ocultar por defecto; ofrecer ocultar; evitar acciones críticas al borde inferior | Apple HIG | §4.4, §6; el pie se acepta porque en web la barra mide el alto de la ventana |
| Cierre con Esc y al salir el foco; sin texto «mostrar/ocultar» | Roselli | §7 |
| Divulgación (botón + `aria-expanded`), no `role="menu"` | W3C APG | §7 |
| Ancho expandido 240–300 px y plegado 48–64 px; tooltips en la barra plegada; probar con contenido real; resaltar el ítem activo con fondo, negritas y color; separar secciones; subítems con chevron y poca profundidad | UX Planet (texto pegado) | §3 (264 px; plegada 72 px, 8 px sobre su rango por el objetivo de 44 px y el anillo de foco), §4, §6; la página de prueba sirve para probar con contenido real |
| Modo «encima», preferencia por tipo, tabla de categorías única, accesibilidad sin `role="menu"` | Acreditaciones 0.107 | §6, §4.10, §7 |
