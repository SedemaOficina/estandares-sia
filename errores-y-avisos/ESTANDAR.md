# Estándar de errores y avisos · v1.0

Aplica a todo sistema, con cuentas o sin ellas. **Ningún proyecto diseña otra página de error ni redacta otro aviso para estos casos: copia esta pieza y cambia su configuración.** Los casos de la sesión están en [`acceso/`](../acceso/ESTANDAR.md).

## 1. Qué debe lograr

Que la persona sepa qué pasó y qué hacer, que no pierda lo que escribió y que no mande dos veces lo mismo.

## 2. Los casos

| Caso | Cómo se ve | Quién lo enciende |
|---|---|---|
| La página no existe | `404.html` | El servidor web |
| No se encontró el registro | Página completa | La pantalla: `noEncontrado()` |
| El sistema falló | Página completa | `cargando()`, sola |
| En mantenimiento | Página completa y `mantenimiento.html` | `cargando()` y el servidor web |
| El navegador no puede, o JavaScript está apagado | Página completa | `arranque.js` y el `<noscript>` |
| Sin internet al abrir | Aviso en lugar de los datos; al volver, carga sola | `cargando()`, sola |
| Está tardando | Aviso en lugar de los datos, a los 10 segundos | `cargando()`, sola |
| Se fue el internet | Aviso fijo arriba | Solo |
| Volvió el internet | Aviso fijo arriba | Solo |
| El envío tardó o se cortó: se revisa si llegó | Aviso en el formulario | La pantalla: `revisaSiLlego()` |
| El archivo no terminó de subir | Aviso en el formulario | La pantalla: `noTerminoDeSubir()` |
| No se pudo consultar | Aviso junto a la consulta | La pantalla: `noSePudoConsultar()` |
| Otra persona ya lo atendió | Ventana | La pantalla: `yaLoAtendio()` |
| Viene mantenimiento | Aviso fijo arriba, desde una hora antes | Solo, con la fecha programada |
| Hay una versión nueva | Aviso fijo arriba | Solo, si hay `urlVersion` |

## 3. Cómo se escribe un aviso

1. Se entiende solo, sin haber leído otra cosa.
2. Una frase dice qué pasó y otra, qué hacer.
3. El porqué va solo si ayuda a decidir.
4. No repite lo que ya se ve en la pantalla.
5. «Lo que escribiste sigue aquí» se dice solo cuando algo falló.
6. Si algo se pierde, se dice.
7. El mismo aviso dice lo mismo en todas partes.

## 4. Reglas

1. **Nada escrito se borra.** Las páginas de error esconden lo que había; no lo quitan. Con algo a medias, «Intentar de nuevo» y el regreso del internet repiten la carga sin recargar la página. También cuenta lo escrito en una ventana abierta.
2. **Un registro ajeno y uno que no existe dan el mismo aviso.** El servidor también contesta lo mismo.
3. **Un texto que viene en la dirección no se pinta.** El folio se repite solo si tiene forma de folio.
4. **Antes de pedir otro envío se revisa si el primero llegó:** cuando se acabó el tiempo, se cortó la conexión o el servidor contestó 5xx. Un rechazo con su mensaje sí es una respuesta. Si la revisión tampoco contesta en 15 segundos, se dice dónde revisar y se libera el botón. Cada envío lleva una clave que no se repite, y el servidor la reconoce.
5. **Una consulta que falla no es un «no existe».** Se dice que todavía no se sabe.
6. **Los datos para soporte** son pantalla, versión y hora. Nunca datos de la persona ni el mensaje técnico.
7. **`404.html` y `mantenimiento.html` no piden nada más al servidor:** llevan dentro estilo, logotipo e imagen, porque salen cuando el sistema está apagado.
8. **La versión nueva no interrumpe:** se avisa solo si no hay nada a medias.
9. **Lo que llega solo no quita el cursor** y se quita con la ✕. Una página de error sí recibe el foco en su título.
10. **La imagen adorna:** no lleva texto ni información, y en teléfono no sale.

## 5. Lo que hace el servidor

- Contesta 401 sin sesión, 403 sin permiso, 404 si el registro no existe o es ajeno, y 503 en mantenimiento.
- Sirve `404.html` y `mantenimiento.html` con su código de error, no con 200:

```nginx
error_page 404 /huertos/404.html;
error_page 502 503 504 /huertos/mantenimiento.html;
```

- Si manda su propia política de seguridad de contenido (CSP), debe admitir el estilo y el guion que esas dos páginas llevan dentro. Se comprueba al instalar.
- Da el mantenimiento programado como `AAAA-MM-DD HH:MM-HH:MM`, en hora de la Ciudad de México, el mismo día; vacío si no hay.

## 6. Antes de darla por buena

1. La consola no muestra ningún problema de configuración.
2. `404.html` y `mantenimiento.html` se armaron con la configuración de este sistema y abren con el sistema apagado.
3. Los textos del `<noscript>` y de `data-ayuda` dicen el soporte de este sistema.
4. Se recorrió con el menú de pruebas en teléfono y en computadora.
5. `pruebas.config.js` no va en la entrega.
