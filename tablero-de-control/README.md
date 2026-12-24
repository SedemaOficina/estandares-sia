# Tablero de control de proyectos · v1.0

Una página por proyecto donde se ve cómo va, qué espera respuesta de cada persona y qué se decidió. Se crea al iniciar el proyecto y Claude la actualiza en el mismo bloque de cada cambio.

| Archivo | Qué es |
|---|---|
| `ESTANDAR.md` | Las reglas: pestañas, estados, permisos, mantenimiento y cómo pasar un tablero anterior. **Léelo primero.** |
| `tablero.html` | La página. No lleva datos del proyecto: se publica tal cual y no se edita. |
| `capacidades.json` | Lo que la página declara al publicarse: base de datos, quién escribe en cada parte y nombres. |
| `datos-ejemplo.json` | Un proyecto ficticio completo. Enseña la forma de cada dato. |
| `pruebas/probar.mjs` | Prueba en navegador con una base simulada que aplica los mismos permisos. |

## Crear un tablero

1. Publicar `tablero.html` como artefacto, con el título «Control del proyecto <nombre>». Nace privado.
2. Declarar las capacidades con el contenido de `capacidades.json`.
3. Consultar el identificador de la persona dueña en la base del artefacto y escribir los datos:

| Ruta | Qué guarda | Quién escribe |
|---|---|---|
| `proyecto/ficha` | Nombre, frase, tamaño, dueño, personas, lo que sigue, etapas y documentos | Claude |
| `proyecto/mapa` | Mapa del trámite (opcional) | Claude, desde el documento del proceso |
| `preguntas/<clave>` | Pregunta, para quién, por qué, recomendación, qué detiene, detalle y estado (`abierta`, `despues`, `cerrada`) | Claude |
| `reglas/<clave>` | Regla corta con su fuente (opcional) | Claude |
| `decisiones/<clave>` | Qué se decidió, quién, cuándo, motivo y dónde se aplicó | Claude |
| `respuestas/<persona>` | `items`: respuestas por clave. `notas`: preguntas y observaciones nuevas | Cada persona, solo lo suyo |
| `revision/<persona>~<clave>` | Cambio propuesto y estado: `revisar`, `autorizada`, `descartada` o `aplicada` | La persona dueña y Claude |

4. Entregar el enlace. Para mandar a alguien directo a sus preguntas: `<enlace>#para-<id de la persona>`.

Las claves (`P-01`, `R-01`, `D-01`) no se repiten entre preguntas, reglas y decisiones, y nunca se reutilizan. `en` es la fecha y hora de cada escritura, en ISO; con ella se calcula «Actualizado».

## Leer y aplicar respuestas

1. Leer `respuestas` y `revision`. Una revisión vale solo si su `sobre` es igual al `en` de la respuesta: si la persona la cambia, vuelve a «Por revisar».
2. A lo que contestó otra persona se le escribe `propuesta` con estado `revisar`. No se cambia nada todavía.
3. Lo que diga `autorizada`, y lo que contestó la persona dueña, se aplica. Después se escribe la revisión como `aplicada` con su enlace, se registra la decisión con la misma clave (y `aporto` si salió de otra persona) y la pregunta pasa a `cerrada`.
4. Toda escritura sobre un dato existente lleva su versión, para no pisar un cambio reciente.

## Comprobar

```bash
node tablero-de-control/pruebas/probar.mjs
```

Necesita Playwright y Chromium. Agregar una carpeta al final guarda capturas.
