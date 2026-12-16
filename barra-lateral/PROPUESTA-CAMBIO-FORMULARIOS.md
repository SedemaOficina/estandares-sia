# Propuesta de cambio al Estándar de formularios del SIA (1.8.0 → 1.9.0)
**Asunto:** incorporar la barra lateral de navegación SEDEMA (iconos y tokens).
**Origen:** Estándar de barra lateral SEDEMA v1.4 (`ESTANDAR-BARRA-LATERAL.md`, `sidebar-sedema.html`).
**Fecha:** 2026-12-16 · **Estado:** borrador para aprobación de la persona responsable del Estándar.

## 1. Diagnóstico
- La barra lateral se construyó de forma artesanal en cada sistema; ya está unificada en un solo estándar, alineado con `tokens.css` 1.8.0.
- El Estándar de formularios no cubre tres cosas que esa barra necesita: **anchos y capa de la barra** (no hay tokens) y **nueve iconos de navegación** (FRM-72 es un catálogo cerrado de 30 símbolos).
- Sin estos cambios, cada proyecto tendría que declarar valores sueltos o copiar iconos fuera del sprite, lo que FRM-67 y FRM-72 prohíben.

## 2. Propuesta
### 2.1 Tokens nuevos en `codigo/css/tokens.css`
Bloque «Tamaños», junto a `--ancho-pagina`:
```css
--ancho-barra:264px;          /* barra lateral de navegación, desplegada */
--ancho-barra-plegada:72px;   /* barra lateral plegada: 44 px de objetivo + márgenes */
```
Bloque «Capas de apilamiento»:
```css
--z-barra-lateral:100;        /* barra lateral; por encima de --z-barra (pasos) y de las listas */
--z-barra-lateral-boton:101;  /* botón de plegar fijo sobre el borde */
--z-barra-lateral-tip:102;    /* tooltip de la barra plegada */
```
Bloque «Movimiento» (opcional; la barra puede usar `--dur-rapida`): sin cambio.

> Verificar que ningún valor de `--z-lista` (30), `--z-barra` (40) ni `--z-dialogo` (50) quede por encima de la barra donde deban convivir. Si un diálogo debe cubrir la barra, `--z-dialogo` debe subir a un valor mayor que 100 **[decisión: __]**.

### 2.2 Símbolos nuevos en `codigo/iconos/sprite.svg` (30 → 39)
Mismo formato del sprite: caja 24×24, trazo propio, sin relleno, `currentColor`; el grosor lo da `.icono` (`--b-2`).
```xml
<symbol id="i-inicio" viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></symbol>
<symbol id="i-registros" viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/></symbol>
<symbol id="i-reportes" viewBox="0 0 24 24"><path d="M4 20V4"/><path d="M4 20h16"/><path d="M8.5 16v-4M12.5 16V8M16.5 16v-6"/></symbol>
<symbol id="i-admin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/></symbol>
<symbol id="i-salir" viewBox="0 0 24 24"><path d="M10 4.5H6.5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5H10"/><path d="M14.5 8 19 12l-4.5 4M19 12H9.5"/></symbol>
<symbol id="i-colapsar" viewBox="0 0 24 24"><path d="M12.5 7 7.5 12l5 5M18 7l-5 5 5 5"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
<symbol id="i-usuario" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></symbol>
<symbol id="i-entrar" viewBox="0 0 24 24"><path d="M14 4.5h3.5A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M9.5 8 5 12l4.5 4M5 12h9.5"/></symbol>
```
| Símbolo | Significado único (FRM-72) | Uso |
|---|---|---|
| `i-inicio` | Pantalla de inicio | Ítem «Inicio» |
| `i-registros` | Lista de registros | Ítem «Registros» |
| `i-reportes` | Reportes y gráficas | Ítem «Reportes» |
| `i-admin` | Administración y parámetros | Ítem «Administración» |
| `i-usuario` | Persona / perfil | Avatar sin iniciales, «Mi perfil» |
| `i-entrar` | Iniciar sesión | Botón «Iniciar sesión» |
| `i-salir` | Cerrar sesión | Botón «Cerrar sesión» |
| `i-menu` | Abrir el menú | Botón «Menú» en pantallas angostas |
| `i-colapsar` | Plegar / desplegar la barra | Botón de plegar (se gira al desplegar) |

Reutilizan los existentes: `i-ubicacion` (Mapa), `i-ayuda` (Ayuda), `i-abajo` (submenú), `i-buscar`, `i-cerrar`.

### 2.3 Regla nueva y regla modificada
**FRM-72 (modificar).** Cambiar «30 símbolos» por «39 símbolos» y añadir: «Los iconos de navegación (inicio, registros, reportes, admin, usuario, entrar, salir, menú, colapsar) solo se usan en la barra lateral y siempre junto a texto visible».

**FRM-[__] (nueva, sección «Navegación»).** *Título:* «Un solo menú lateral por sistema, con la barra estándar». *Regla:* el sistema de captura interna con más de una pantalla usa la barra lateral estándar (`modulos/barra-lateral`), que lleva el menú, el inicio de sesión, «Mi perfil» y «Cerrar sesión»; no se duplica el menú en otro lugar. Cada proyecto solo edita `MENU`, `ROLES`, `SESION` y `CONFIG`. *Porque:* menús distintos por sistema obligan a reaprender y a corregir los mismos errores de accesibilidad. *Nivel:* [BASE / módulo] **[decisión: __]**. *Origen:* Estándar de barra lateral v1.4, decisiones D1–D14 (2026-12-16). *Verificación:* teclado, foco, 44 px, contraste, modos por ancho (ver §4).

### 2.4 Módulo nuevo `codigo/modulos/barra-lateral/`
Siguiendo el patrón de los demás módulos: `barra-lateral.css`, `barra-lateral.js`, entrada en `codigo/manifiesto.json` (nivel, propósito, cuándo, cuándo no, dependencias, accesibilidad, comportamiento en teléfono). Base: `sidebar-sedema.html` v1.4, ya sin valores sueltos salvo los tokens propuestos.
Requiere adaptaciones para el auditor: `@media` solo con 560/760/1024 px y `min-width`. El umbral de 1600 px vive solo en JS (`matchMedia`) y el CSS lee `data-menu`, así que no hace falta `--bp-xl` (confirmado en el código de acreditaciones); un selector, una declaración, sin literales de color.

## 3. Implementación
1. Responsable del Estándar aprueba §2.1–2.3 y las dos decisiones marcadas.
2. Agregar tokens y símbolos; actualizar FRM-72 y crear FRM-[__]; ficha en la guía visual (catálogo de iconos y ficha de la barra).
3. Empaquetar el módulo y registrarlo en el manifiesto; pasar `npm run verificar` y las pruebas de contraste de `herramientas/pares-contraste.json` (pares: guinda/blanco, gris/blanco, `--pend-txt`/`--pend-bg`, blanco/`--pend`, `--foco`/blanco).
4. Publicar 1.9.0 con nota en `CHANGELOG.md` («Si tu proyecto tenía su propia barra lateral…»).
5. Migrar acreditaciones (bloques de §11A del estándar de la barra).

## 4. Verificación propuesta (para `pruebas/`)
- Teclado: Tab recorre ítems, Enter/Espacio abre submenú, Esc cierra la barra superpuesta y devuelve el foco.
- Todos los controles ≥ 44 px (`--objetivo-min`), también plegada.
- Foco visible `--foco` 3 px; contraste de insignias (7.28:1 y 6.39:1; medir plegada con borde blanco de 2 px).
- Anchos 800, 1024, 1280, 1440, 1700: modo lista en la página, riel, superposición y empuje.
- Cierre de sesión con y sin cambios sin guardar; anuncio «Sesión cerrada.».
- Sin solicitudes a terceros (FRM-77).

## 5. Impacto
- **Beneficio:** un solo menú, accesible y coherente en todos los sistemas; los iconos entran al catálogo y se mantienen en un lugar.
- **Costo:** 3 tokens, 9 símbolos, 1 módulo, 1 regla nueva y 1 modificada; migración de los sistemas existentes por bloques.
- **Riesgo:** el módulo es de navegación, no de captura; si el Estándar se limita a formularios, conviene publicarlo como estándar hermano que **consume** `tokens.css` y el sprite, y solo ampliar aquí tokens e iconos. **[decisión: __]**

## 6. Decisiones que requiere
1. ¿La barra es módulo del Estándar de formularios o estándar hermano que lo consume?
2. *(Resuelta)* El modo ≥ 1600 px no requiere punto de quiebre nuevo: vive en JS.
3. ¿`--z-dialogo` sube por encima de `--z-barra-lateral`?
4. Número y nivel de la regla nueva (no se asignó número: no se inventa).
