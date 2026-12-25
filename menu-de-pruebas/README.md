# Menú de pruebas · v1.3

Barra y menú para probar un sistema con usuarios y casos ficticios, sin crear cuentas ni llenar formularios. **Todo proyecto nuevo con más de una pantalla, usuario o caso sale con él; no se diseña otro.**

| Archivo | Qué es |
|---|---|
| `ESTANDAR.md` | Las reglas: qué lleva, cómo se escriben los casos, seguridad y de qué proyecto salió cada cosa. **Léelo primero.** |
| `menu-de-pruebas.js` | El menú completo, en un archivo y sin dependencias. Se copia y no se edita. |
| `ejemplo/` | Un sistema ficticio que lo usa. `pruebas.config.js` es el modelo de configuración. |
| `pruebas/recorrer.mjs` | Pasa por todas las paradas de **cualquier** proyecto que use el menú y dice cuáles fallan. |
| `pruebas/probar.mjs` | Prueba del menú mismo, con el ejemplo. |

## Ponerlo en un proyecto

1. Copiar `menu-de-pruebas.js` y crear `pruebas.config.js` a partir del ejemplo.
2. Cargarlos después del sistema y antes de arrancarlo, juntos y marcados para retirarlos:

   ```html
   <!-- SOLO PRUEBAS: estas dos líneas no van en la entrega. -->
   <script src="menu-de-pruebas.js"></script>
   <script src="pruebas.config.js"></script>
   ```

3. Decir la versión en la página, `<meta name="sia-version" content="0.1">`, o en `version` de la configuración.
4. Comprobar: `node menu-de-pruebas/pruebas/recorrer.mjs <página o dirección>`.

En Apps Script los dos archivos van como HTML incluidos con `<script>`; en una página de un solo archivo, dentro de ella.

## La configuración

```js
const inicio = MenuPruebas.iniciar({
  sistema: 'mi-sistema',
  personas: [{ clave: 'revisa', nombre: 'Zutano Ejemplo', papel: 'Revisión', nota: 'Aprueba o pide correcciones.' }],
  pantallas: [{ clave: 'bandeja', nombre: 'Por revisar', persona: 'revisa', prueba: 'Abrir una solicitud.' }],
  casos: [{ clave: 'vacia', etapa: 'Revisión', nombre: 'Nada por revisar', persona: 'revisa', pantalla: 'bandeja',
    prueba: 'La lista vacía.', debe: 'Dice que no hay solicitudes.' }],
  abrir({ persona, pantalla, caso }) { /* abre la pantalla con esa persona y los datos de ese caso */ }
});
if (inicio) { /* arranca el sistema con inicio.persona, inicio.pantalla e inicio.caso */ }
```

| Campo | Para qué | |
|---|---|---|
| `sistema` | Nombre corto. Separa lo recordado entre proyectos | Obligatorio |
| `personas` | Con quién se entra. «Sin sesión» es una persona más. Si se crean cuentas durante la prueba, `get personas()` y aparecen solas | Obligatorio |
| `pantallas` | Todas, en el orden en que se recorren. Con `caso`, abre con esos datos | Obligatorio |
| `abrir(estado)` | Lo único que el menú le pide al sistema. En un sistema de varias páginas basta con ir a la dirección. Si pregunta antes de salir con algo a medias y la persona se queda, devuelve `false` y la barra regresa a donde estaba | Obligatorio |
| `casos` | Situaciones con datos listos | Recomendado |
| `recorridos` | Listas propias de paradas; cada una dice `pantalla` o `caso` | Opcional |
| `respuestas` | Cómo responde el envío simulado; la primera es la normal | Opcional |
| `opciones` | Casillas. Con `pantallas`, solo salen ahí | Opcional |
| `acciones(estado)` | Botones de esa pantalla: `[['Llenar con datos ficticios', función]]` | Opcional |
| `alCambiar(estado)` | Avisa que cambió una respuesta o una opción. Si devuelve `false`, el cambio se deshace | Opcional |
| `reiniciar()` y `guardado()` | Vuelve a los datos de ejemplo; dice qué se borra | Opcional |
| `empuja` | Selector de lo que el sistema tiene fijo arriba, para que baje. La barra lateral y la de pasos de los estándares bajan solas | Opcional |
| `donde` | Dónde poner la barra, si `body` acomoda a sus hijos en columnas | Opcional |

Lo que el sistema puede llamar, siempre preguntando antes si existe:

- `window.MenuPruebas && MenuPruebas.estoyEn('bandeja', 'revisa')`: se cambió de pantalla sin usar el menú. La persona es opcional; se dice si también puede cambiar.
- `MenuPruebas.estado().respuesta`: solo en el servicio simulado, nunca en el código que va al servidor.

**Recuadros del sistema.** Con un `<dialog>` modal abierto, la barra se muda dentro de él para que «Siguiente» se pueda usar, y regresa al cerrarse. Al pasar a otra parada se cierran los recuadros de la anterior. Si `abrir()` usa el mismo recuadro para otra parada, que lo cierre y lo vuelva a abrir: así el menú sabe que es de la parada nueva.

`MenuPruebas.comprobar(configuracion)` devuelve los problemas: claves repetidas, personas o pantallas que no existen, casos sin «qué debe pasar». También salen en la consola al abrir.

## Entregar

Se quitan las dos líneas, `menu-de-pruebas.js` y `pruebas.config.js`. Si algo se queda, el menú no aparece con la versión 1.

## Comprobar el menú

```bash
node menu-de-pruebas/pruebas/probar.mjs
```

Necesita Playwright y Chromium. Con `npm install` en `formularios/` también revisa accesibilidad con axe-core.
