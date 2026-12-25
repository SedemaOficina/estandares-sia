# Estándar del menú de pruebas · v1.3

Aplica a todo sistema con más de una pantalla, más de un tipo de usuario o más de un caso que probar. **Nace con la primera versión de prueba y se retira al entregar.**

## 1. Qué debe lograr

Que cualquier persona pueda ver todas las pantallas, como cada usuario y en cada situación, sin crear cuentas, sin llenar formularios y sin preguntar cómo.

## 2. Qué lleva

| Pieza | Qué hace |
|---|---|
| **Barra** (arriba, siempre a la vista) | «Anterior» y «Siguiente» pasan de una pantalla a otra sin abrir el menú. En medio, la lista para saltar a cualquiera y en qué número va. |
| **Renglón de contexto** | Con quién se entró, qué probar y qué debe pasar. Si hay una falla simulada encendida, lo dice y ofrece «Apagar». |
| **Menú de pruebas** | Entrar como otra persona, ir a un caso o elegir qué recorrer. |
| **En esta pantalla** | Solo si algo aplica: «Llenar con datos ficticios», «Saltar las preguntas obligatorias». |
| **Más opciones de prueba** (plegado) | Cómo responde el sistema (normal, falla, lento) y «Empezar de cero», que dice qué se borra y pide confirmación. |

## 3. Qué se recorre con «Siguiente»

- **Todas las pantallas**, agrupadas por quién las usa. Sale solo de la configuración.
- **Todos los casos**, por etapa. También sale solo.
- **Recorridos del proyecto**: por ejemplo, un trámite de principio a fin, donde cada paso entra con la persona que lo hace.

Cada parada trae su persona y sus datos listos. Se puede llegar a cualquiera sin haber hecho la anterior.

## 4. Cómo se escriben los casos

1. Un caso es una situación, no una pantalla: «Con observaciones», «Préstamo vencido», «Lista vacía».
2. Cada caso dice su etapa, quién entra, **qué probar** y **qué debe pasar**.
3. Todo tipo de usuario tiene al menos una persona, y toda etapa, al menos un caso.
4. Se incluyen siempre la lista vacía, lo devuelto o rechazado, y lo vencido, si el sistema los tiene.
5. Los datos de un caso no pisan lo que la persona capturó.
6. Personas y datos son ficticios y se nota («Fulana de Tal», `@ejemplo.local`).
7. Un sistema nuevo empieza con sus pantallas y agrega los casos conforme se construyen. Cada pantalla o situación nueva entra al menú en el mismo cambio.

## 5. Seguridad

- **Solo existe en versiones 0.N.** Con la versión 1 no aparece, aunque los archivos se hayan quedado. Además, sus archivos no van en la entrega.
- **No da permisos.** Elige con qué datos ficticios se abre cada pantalla. En el sistema real, el perfil lo dice el servidor.
- El menú no lleva contraseñas, cuentas reales ni datos personales.
- El sistema debe funcionar completo sin los archivos de prueba.

## 6. Qué no lleva

| No va aquí | Dónde va |
|---|---|
| Anotar observaciones o marcar «funciona» y «falla» | Tablero de control del proyecto |
| Opciones de diseño por decidir | Página aparte; se retira al decidir |
| Mapeo de campos, documentación | Documentos del proyecto |
| Funciones que necesite el personal en el sistema real | El sistema, con su permiso |

## 7. Accesibilidad y pantallas

Todo se usa con teclado; el foco se queda en «Siguiente» para seguir avanzando; cada cambio se anuncia; todo control mide 44 px o más. Si el sistema pregunta antes de salir con algo a medias, el menú también lo respeta. Con un recuadro del sistema abierto, la barra sigue a la vista y se puede usar. La barra reserva su lugar y no tapa el sistema: baja sola la barra lateral y la barra de pasos de los estándares. En teléfono queda en un renglón.

## 8. Antes de dar por buena una versión de prueba

1. `recorrer.mjs` pasa por todas las paradas, en computadora y en teléfono, sin errores.
2. La consola no muestra problemas de configuración.
3. El sistema funciona sin los archivos de prueba.

## 9. De dónde sale cada cosa

| Proyecto | Qué se tomó | Qué se dejó fuera |
|---|---|---|
| **Acreditaciones** | Una vista a la vez, «En esta pantalla», saltar obligatorias, respuestas simuladas, empezar de cero y que solo exista en versiones 0.N | El botón fijo abajo, que hubo que mover para que no tapara opciones; tres pasos para llegar a un caso |
| **SIGO** (avisos) | «Anterior», «Siguiente» y la lista en la barra | — |
| **Denuncia ambiental** | Casos completos, probados automáticamente | El mapeo de campos y las ramas dentro del panel |
| **Compensaciones** | Qué probar y qué debe pasar en cada caso, con su persona | Marcar resultados: va en el tablero |
| **Registro de Plantaciones** | Una persona por papel y decir qué se borra al empezar de cero | — |

## 10. Registro de cambios

- **1.3 (25/12/2026).** Para usarse en SIGO: la barra sigue a la persona aunque cambie sin el menú, un ajuste que no se acepta vuelve a como estaba y el recorrido automático lee los marcos.
- **1.2 (25/12/2026).** Para usarse en SIGO: con un recuadro abierto, la barra queda encima, se puede usar y no lo tapa; al pasar a otra parada se cierran los recuadros de la anterior.
- **1.1 (25/12/2026).** Para usarse en SIGO: «Siguiente» respeta el aviso de salir con algo a medias y las cuentas creadas durante la prueba aparecen en la lista.
- **1.0 (25/12/2026).** Primera versión, a partir de la revisión de los menús de cinco proyectos.
