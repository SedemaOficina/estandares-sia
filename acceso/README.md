# Acceso · v1.1

Página de entrada para los sistemas de la Secretaría: iniciar sesión, recuperar la contraseña, estrenar la cuenta con un código y cambiar la contraseña temporal. **Se copia y se configura; no se diseña otra.**

| Archivo | Qué es |
|---|---|
| `ESTANDAR.md` | Las reglas y lo que contesta el servidor. **Léelo primero.** |
| `acceso.js`, `acceso.css` | La página completa. Se copian y no se editan. |
| `sesion.js` | Los casos de la sesión, para las páginas de adentro. Se copia y no se edita. |
| `ejemplo/acceso.config.js` | **Modelo de configuración**: es lo único que escribe cada proyecto. |
| `ejemplo/index.html` | Ejemplo de tú, con correo e ilustración. |
| `ejemplo/usted.html` | Ejemplo de usted, con CURP, sin ilustración y con el correo apagado. |
| `ejemplo/dentro.html`, `ejemplo/dentro-usted.html` | Una página de adentro, con los casos de la sesión. |
| `pruebas/probar.mjs` | Prueba de las dos variantes en navegador. |

Necesita el núcleo de [formularios](../formularios/README.md) 1.10.1 o posterior.

## Ponerla en un proyecto

1. Copiar `acceso.js`, `acceso.css` y `ejemplo/index.html`, y ajustar las rutas.
2. Escribir `acceso.config.js` a partir del modelo.
3. Quitar `servidor-simulado.js` cuando el servidor esté listo. Si no vive en `/acceso`, decirlo en `api`.
4. Abrir la página: si algo falta en la configuración, la consola lo dice.

| Campo | Para qué | |
|---|---|---|
| `nombre`, `siglas` | Cómo se llama el sistema. Sin siglas, el nombre va grande | `nombre`, obligatorio |
| `logo` | `{ src, alt }` | Obligatorio |
| `soporte` | `{ correo, telefono, lugar, horario }`: al menos uno de los tres primeros | Obligatorio |
| `trato` | `'tu'` o `'usted'`; cambia todos los textos, también los errores | `'tu'` |
| `cuenta` | `'correo'`, `'curp'` o `'usuario'` | `'correo'` |
| `correo` | `false` mientras el SIA no encienda el correo | `true` |
| `inicio` | A dónde se va al entrar | `'./'` |
| `alEntrar(respuesta)` | En lugar de `inicio`, si el destino depende del perfil | Opcional |
| `ilustracion` | Imagen decorativa | Opcional |
| `crearCuenta` o `sinCuenta` | `{ texto, href }` si la persona se registra sola; un texto si alguien se la da | Opcional |
| `contrasena` | `{ minimo, letrasYNumeros, sinCuenta }` | 10, sí, sí |
| `codigo` | `{ minutos, esperaSegundos }` | 15 y 60 |
| `pagina` | La página de entrada, a donde regresa la sesión que termina | `'acceso.html'` |
| `sesion` | `{ avisoMinutos, maximoHoras, anotaSegundos, aparte }`; `aparte: true` en una pantalla con reglas propias, como un examen | 2, 12, 60, `false` |
| `api` | Dirección del servicio | `'/acceso'` |
| `textos` | Cambiar un texto. Se usa lo menos posible | Opcional |

## La sesión en las páginas de adentro

Necesita el estándar de [errores y avisos](../errores-y-avisos/README.md). Con los guiones en el orden de `ejemplo/dentro.html`:

```js
const avisos = Avisos.iniciar(), sesion = Sesion.iniciar(avisos);
sesion.termina();                       // si un envío contesta 401
sesion.sinPermiso({ perfil: 'Consulta' }); // si contesta 403
```

Sin `sesion.js`, el sistema manda a `acceso.html?aviso=sesion&volver=/pagina-actual`.

## Probar

`node acceso/pruebas/probar.mjs`; la sesión se prueba con `node errores-y-avisos/pruebas/probar.mjs sesion anchos`
