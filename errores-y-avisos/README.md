# Errores y avisos · v1.0

Lo que ve la persona cuando algo sale mal: páginas completas y avisos dentro de la pantalla. **Se copia y se configura; no se diseña otra.**

| Archivo | Qué es |
|---|---|
| `ESTANDAR.md` | Los 15 casos y las reglas. **Léelo primero.** |
| `avisos.js`, `avisos.css` | Las páginas y los avisos. Se copian y no se editan. |
| `arranque.js`, `sin-js.css` | Navegador viejo y JavaScript apagado. Se copian y no se editan. |
| `herramientas/armar.mjs` | Arma `404.html` y `mantenimiento.html` con la configuración. |
| `ejemplo/avisos.config.js` | **Modelo de configuración**: es lo único que escribe cada proyecto. |
| `ejemplo/index.html`, `ejemplo/usted.html` | Ejemplo de tú, con imagen, y de usted, sin ella. |
| `ejemplo/sistema.js` | Cómo se llama a cada aviso. |
| `pruebas/probar.mjs` | Pruebas en navegador, con los casos de sesión de `acceso/`. |

Necesita el núcleo de [formularios](../formularios/README.md) 1.9.6 o posterior.

## Ponerla en un proyecto

1. Copiar `avisos.js`, `avisos.css`, `arranque.js` y `sin-js.css`.
2. Escribir `avisos.config.js` a partir del modelo.
3. En cada página, copiar de `ejemplo/index.html` el `<noscript>` y los guiones en ese orden: `arranque.js` va primero.
4. Si hay imagen: `class="con-imagen"` en `<html>` y `.sis-imagen{background-image:url("…")}` en la hoja del sistema.
5. Encenderla: `const A = Avisos.iniciar();`
6. Armar las dos páginas fijas y volver a armarlas si cambia la configuración: `node errores-y-avisos/herramientas/armar.mjs ruta/avisos.config.js`

| Campo | Para qué | |
|---|---|---|
| `nombre`, `clave` | Cómo se llama el sistema y su nombre corto, en minúsculas | Obligatorio |
| `soporte` | `{ correo, telefono, lugar, horario }`: al menos uno de los tres primeros | Obligatorio |
| `logo`, `raiz` | `{ src, alt }` y la carpeta en el servidor (`'/huertos/'`) | Obligatorio para las páginas fijas |
| `trato` | `'tu'` o `'usted'` | `'tu'` |
| `inicio` | A dónde lleva «Ir al inicio» | `'./'` |
| `imagen` | Imagen de las páginas fijas | Opcional |
| `version`, `urlVersion` | La versión y el archivo que dice la última | Opcional |
| `mantenimiento` | Función que da el periodo programado | Opcional |
| `ayuda` | Dirección de la página de ayuda | Opcional |
| `datosParaSoporte` | Pantalla, versión y hora, con botón para copiarlos. Para el personal | `false` |
| `aparte` | `true` en una pantalla con reglas propias, como un examen: no recibe avisos que llegan solos | `false` |
| `textos` | Cambiar un texto. Se usa lo menos posible | Opcional |

## Llamarla

```js
const datos = await A.cargando(() => Avisos.pide('/api/prestamos')); // si falla, ya lo dijo: e.avisado
A.noEncontrado({ que: 'ese préstamo', folio, hacer: [['Ver los préstamos', 'prestamos.html']] });
alFallar: (e) => A.revisaSiLlego(e, form, { que: 'tu solicitud', donde: '«Préstamos»', comprueba, llego });
A.noTerminoDeSubir(lugar, { documento: 'Tu identificación', van, de, continua });
A.noSePudoConsultar(lugar, { que: 'si está vigente', reintenta });
A.yaLoAtendio({ titulo, texto, hacer });
A.enviado(); // lo escrito ya se guardó: no queda nada a medias
```

Con algo a medias, `cargando()` no falla: espera a que la persona intente de nuevo y entrega los datos cuando lleguen.

`revisaSiLlego()` devuelve `true` si el envío quedó en duda. Lo reconoce por `plazo`, `sinRespuesta`, `respuesta` de 500 en adelante o el error de red del navegador; un envío propio (`enviar`) debe lanzar uno de ellos. `A.enviado(form)` limpia solo ese formulario.

Lo que lance `cargando()` lleva `respuesta` (el código) o `sinRespuesta: true`; `Avisos.pide` ya lo hace.

## Probar

`node errores-y-avisos/pruebas/probar.mjs`, o solo una parte: `paginas`, `arranque`, `fijas`, `avisos`, `sesion` o `anchos`.
