# Estándar de acceso · v1.1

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

### La sesión, dentro del sistema (`sesion.js`)

| Caso | Qué se ve |
|---|---|
| Está por cerrarse | Ventana dos minutos antes, con la cuenta atrás. «Seguir aquí» la renueva; en el límite de 12 horas solo se avisa |
| Terminó sin nada a medias | Va a la entrada, que dice por qué y después regresa a la misma página |
| Terminó con algo a medias | La pantalla se tapa por completo y pide la contraseña ahí mismo; lo escrito no se pierde. Si la página nunca supo de quién era la sesión, pide también la cuenta |
| Su perfil no abre esta sección | Página completa: dice con qué perfil entró y a quién pedir el acceso |

La sesión se cierra a la hora sin uso y a las 12 horas como máximo, para todos. Escribir, tocar o elegir un archivo es uso. Si la primera petición falla, se repite cada 10 segundos.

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

1. **No se revela quién tiene cuenta.** Pedir un código contesta lo mismo, exista o no. Si falla la cuenta o la contraseña, el aviso es el mismo. Usar un código con una cuenta que no existe contesta el mismo `CODIGO_INVALIDO`. Los límites de intentos y las esperas (429) se aplican igual, exista o no la cuenta.
2. **El texto de un rechazo es el que manda el servidor.** La pantalla solo elige junto a qué campo va.
3. **El código** son 6 números; se acepta con espacios o guion. El nuevo anula al anterior.
4. **Las reglas de la contraseña se dicen antes de escribirla**, y se revisan también en el servidor. «Sin la cuenta» quiere decir: no contiene lo que va antes de la arroba (o la cuenta completa, si no es correo), sin distinguir mayúsculas y solo si mide 4 caracteres o más.
5. **Ninguna contraseña se queda en la pantalla** al cambiar de vista ni al entrar, ni viaja en la dirección. La cuenta escrita sí pasa de una vista a otra.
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
| `/acceso/sesion` | nada | Anota que se usó y contesta `{ cuenta, quedaSegundos, maximo }`; 401 si terminó |
| `GET /acceso/sesion` | nada | Lo mismo, **sin** contar como uso |
| `/acceso/salir` | nada | `{}` y cierra la sesión |

`maximo` es `true` cuando lo que queda ya no se puede alargar. El servidor decide cuánto queda; la pantalla solo lo explica. Un 403 se atiende con `sinPermiso()`.

«Cuenta» es `correo`, `curp` o `usuario`, según la configuración. Un rechazo es `{ codigo, mensaje }`: `CODIGO_INVALIDO` se marca en el código y `NUEVA_INVALIDA`, en la contraseña.

- Cuánto dura un código, cuántos intentos admite y cada cuánto se puede pedir otro lo fija el SIA. La pantalla solo repite los minutos y la espera que diga la configuración (`codigo`).
- Con contraseña temporal, la sesión no sirve para nada más hasta cambiarla.
- La pantalla no sustituye ninguna revisión del servidor.

## 6. Por confirmar

- **Largo de la contraseña.** El valor inicial es 10 caracteres, con letras y números y sin la cuenta. Hay sistemas que piden 12. La regla común la confirma el equipo del SIA.

## 7. Antes de darla por buena

1. La consola no muestra ningún problema de configuración.
2. Las reglas de contraseña son las mismas que en el servidor.
3. El botón del correo llega a `#codigo`.
4. Se recorrió con el menú de pruebas en teléfono y en computadora.
5. `servidor-simulado.js`, `sesion-simulada.js` y los `pruebas.config.js` no van en la entrega.
