# Prueba de carga

Todo se corre desde `backend/`, con un archivo `.env.carga` (ignorado por Git) que tiene las mismas variables `DB_*`
que el backend en Render, más `API_URL` (termina en `/api`) y `CARGA_PASSWORD` (mínimo 8 caracteres).

| Orden | Comando | Qué hace |
|---|---|---|
| 1 | `node --env-file=.env.carga scripts/carga/indices.mjs` | Crea los 12 índices. No toca datos. |
| 2 | `node --env-file=.env.carga scripts/carga/poblar.mjs` | Carga unas 330 mil filas. |
| 3 | `node --env-file=.env.carga scripts/carga/medir.mjs` | Mide la API con 1, 10, 25 y 50 usuarios a la vez. |
| 4 | `node --env-file=.env.carga scripts/carga/limpiar.mjs` | Borra solo lo cargado. |

Los usuarios de carga son `entrenador1@carga.evobox.test` (500 boxeadores), `boxeador1@carga.evobox.test`
(100 entrenamientos) y así. `poblar` y `limpiar` cuentan los datos de los demás usuarios antes y después, y si algo
cambió deshacen todo. Volumen ajustable con `BOXEADORES`, `ENTRENADORES`, `ENTRENAMIENTOS` y `ENTRENAMIENTOS_EXTREMO`.
