# Estándar de acceso · v1.0

Aplica a todo sistema donde alguien entra con una cuenta: personal o ciudadanía. **Ningún proyecto diseña otra página de entrada: copia esta y cambia su configuración.** Un sistema sin cuentas no la lleva.

## 1. Qué debe lograr

Que cualquier persona entre, recupere su contraseña o estrene su cuenta sin pedir ayuda, y que la pantalla no revele quién tiene cuenta.

## 2. Las pantallas

| Pantalla | Dirección | Cuándo |
|---|---|---|
| Inicia sesión | `#entrar` | Siempre |
| ¿Olvidaste tu contraseña? | `#olvide` | Pide el código. Con el correo apagado, dice a quién pedir una contraseña temporal |
| Crea tu contraseña («Tengo un código») | `#codigo` | Sirve a la invitación y al olvido. Aquí llega el botón del correo |
| Contraseña guardada | `#entrar` | Es un aviso en la entrada, con la cuenta ya escrita |
| Cambia tu contraseña temporal | sin dirección | Solo cuando el servidor responde `temporal: true` |

Avisos de la entrada: datos equivocados, demasiados intentos, sin conexión, el sistema no responde y la sesión terminó (`?aviso=sesion`).

Los demás casos de sesión (por cerrarse, terminada con algo a medias, perfil sin permiso) se agregan en la siguiente versión.

## 3. Qué cambia en cada sistema y qué no

| Se configura | No se cambia |
|---|---|
| Nombre, siglas, logotipo e ilustración | Las pantallas y su orden |
| Trato: de tú o de usted | La letra, los colores, los campos y los botones |
| Con qué se entra: correo, CURP o usuario | Dónde va cada enlace y cada aviso |
| Correo encendido o apagado | Cómo se recupera la contraseña |
| Reglas de la contraseña, iguales a las del servidor | «Mostrar contraseña», debajo del campo |
| Quién da la cuenta, soporte y horario | Lo que no se revela |

La ilustración es opcional y solo adorna: no lleva texto ni información. En computadora va a la izquierda; en teléfono, en una franja arriba.

## 4. Reglas

1. **No se revela quién tiene cuenta.** Pedir un código contesta lo mismo, exista o no. Si falla la cuenta o la contraseña, el aviso es el mismo.
2. **El texto de un rechazo es el que manda el servidor.** La pantalla solo elige junto a qué campo va.
3. **El código** son 6 números; se acepta con espacios o guion. El nuevo anula al anterior.
4. **Las reglas de la contraseña se dicen antes de escribirla**, y se revisan también en el servidor.
5. **Ninguna contraseña se queda en la pantalla** al cambiar de vista, ni viaja en la dirección. La cuenta escrita sí pasa de una vista a otra.
6. **Al entrar se regresa a la página que se pidió** (`?volver=`), solo si es del mismo sitio.
7. **Se puede pegar y usar un gestor de contraseñas** en todos los campos.
8. **Nada de cuentas ni contraseñas en el código.** Los ejemplos son ficticios.

## 5. Lo que hace el servidor del SIA

| Petición (`POST`) | Manda | Contesta |
|---|---|---|
| `/acceso/entrar` | cuenta, `contrasena` | `{}` y abre la sesión, o `{ temporal: true }` |
| `/acceso/olvide` | cuenta | `{ mensaje }`, siempre el mismo |
| `/acceso/codigo` | cuenta, `codigo`, `nueva` | `{}`; no abre sesión |
| `/acceso/contrasena` | `actual`, `nueva` | `{}` |

«Cuenta» es `correo`, `curp` o `usuario`, según la configuración. Un rechazo es `{ codigo, mensaje }`: `CODIGO_INVALIDO` se marca en el código y `NUEVA_INVALIDA`, en la contraseña.

- Código: vence en 15 minutos si se olvidó la contraseña y en 72 horas si es invitación; 5 intentos; uno cada minuto y 5 por hora.
- Con contraseña temporal, la sesión no sirve para nada más hasta cambiarla.
- La pantalla no sustituye ninguna revisión del servidor.

## 6. Por confirmar

- **Largo de la contraseña.** El valor inicial es 10 caracteres, con letras y números y sin la cuenta. Hay sistemas que piden 12. La regla común la confirma el equipo del SIA.

## 7. Antes de darla por buena

1. La consola no muestra ningún problema de configuración.
2. Las reglas de contraseña son las mismas que en el servidor.
3. El botón del correo llega a `#codigo`.
4. Se recorrió con el menú de pruebas en teléfono y en computadora.
5. `servidor-simulado.js` y `pruebas.config.js` no van en la entrega.
