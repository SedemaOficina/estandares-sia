# Estándar de barra lateral de navegación (SEDEMA) · v1.4

Una sola barra lateral izquierda, reutilizable, para los sistemas de la Secretaría con más de una pantalla: lleva el menú, el inicio de sesión, «Mi perfil» y «Cerrar sesión». **Si un proyecto pide un menú lateral, se usa este estándar; no se diseña otro.**

Toma de `formularios/` (sin copiarlos) los tokens (`codigo/css/tokens.css`), las tipografías (`codigo/fuentes/`) y la clase `.icono`.

| Archivo | Qué es |
|---|---|
| `ESTANDAR.md` | Las reglas: anatomía, medidas, contenido del menú, roles, cuenta, modos de ventana, accesibilidad, CSS y registro de decisiones D1–D14. **Léelo primero.** |
| `sidebar-sedema.html` | Implementación de referencia (CSS, sprite, motor JS y tabla `MENU`). Se copia y se edita solo `MENU`, `ROLES`, `SESION`, `CONFIG` y el nombre del sistema. |
| `prueba-barra-lateral.html` | Página de prueba con datos ficticios: anchos 800–1700 px, perfiles, cierre de sesión con cambios sin guardar. |
| `PROPUESTA-CAMBIO-FORMULARIOS.md` | Tokens y símbolos que la barra necesita y que aún no están en el Estándar de formularios (pendiente de aprobación). |

**Estado:** los tres tokens (`--ancho-barra`, `--ancho-barra-plegada`, `--z-barra-lateral`) y los nueve símbolos de navegación están como propuesta; hasta aprobarse, la referencia los declara por su cuenta. Los datos de la referencia y la prueba son ficticios.
