# Estado de la Epica 5: Monitoreo nutricional

Actualizado: 2026-11-09

## Alcance acordado

En esta etapa se completaron cambios de backend para HU-13, HU-14 y el alcance reducido de HU-15. El usuario pidió dejar frontend y pruebas para una etapa posterior.

HU-15 se redujo a: el entrenador vinculado consulta el resumen nutricional actual de su boxeador y puede aprobar o ajustar manualmente una referencia sugerida. No forman parte del alcance actual el historial de 7/30/90 días ni las notificaciones push.

## HU-13: Obtener referencia calórica

### Implementado en backend

- `POST /api/boxeadores/:idBoxeador/referencias-nutricionales`
- Solo lo puede invocar el boxeador autenticado sobre su propio ID.
- Valida que el objetivo pertenezca a un entrenamiento del boxeador y requiere una medicion fisica previa.
- Calcula calorias y macros con la formula que ya estaba en el prototipo.
- Guarda la referencia como sugerencia pendiente (`aprobada = false`) y reemplaza sugerencias pendientes anteriores sin cerrar la meta aprobada vigente.
- La respuesta incluye el ID, calorias diarias/semanales, macros, fecha de pesaje y estado de aprobacion.

### Pendiente

- Frontend del boxeador: elegir objetivo y fecha de pesaje, solicitar el calculo y mostrar la sugerencia y sus macros.
- Acordar la fuente/listado de objetivos disponibles. El endpoint recibe `objetivoId`, pero la consulta de objetivos depende de entrenamiento (HU-02/HU-03), que aun no esta implementada.
- Confirmar la formula: fue tomada del prototipo y no esta especificada numericamente en el documento DDD/API.

## HU-14: Registrar consumo

### Implementado en backend

- `POST /api/boxeadores/:idBoxeador/registros-consumo`
- Solo el boxeador autenticado puede registrar datos para su propio ID.
- Recibe fecha, calorias y gramos de proteinas, carbohidratos y grasas; permite cero y rechaza valores negativos.
- Cada request guarda una entrada fechada. Varias entradas pueden registrarse para una misma fecha.
- `GET /api/boxeadores/:idBoxeador/nutricion?fecha=YYYY-MM-DD` devuelve entradas, total diario, meta aprobada, sugerencia pendiente y comparacion diaria de calorias/macros.

### Pendiente

- Frontend del boxeador para registrar consumo y consultar el resumen diario.
- El contrato actual registra entradas sin nombre/tipo de comida. Si el producto necesita distinguir desayuno, almuerzo, etc., habra que ampliar el modelo y contrato.
- El porcentaje de progreso compara consumido contra meta; `EN_RANGO` significa igualdad exacta, porque no se definio una tolerancia.

## HU-15: Supervisar nutricion

### Implementado en backend

- La consulta `GET /api/boxeadores/:idBoxeador/nutricion` acepta al boxeador dueño o al entrenador actualmente vinculado.
- `PATCH /api/referencias-nutricionales/:idReferenciaNutricional` permite al entrenador resolver una sugerencia con `accion: APROBAR` o `accion: AJUSTAR` y los cuatro valores nutricionales.
- Verifica que la referencia pertenezca al boxeador del entrenador autenticado y que siga pendiente.
- Al aprobar, conserva los valores sugeridos. Al ajustar, cierra la sugerencia y la referencia aprobada anterior, crea una nueva meta aprobada y conserva la fecha de pesaje.
- Los cambios se guardan en una transaccion.

### Pendiente

- Pestaña Nutricion del perfil del entrenador: presentar el resumen actual y la sugerencia pendiente; agregar acciones Aprobar y Ajustar manualmente.
- Formulario de ajuste de calorias/macros y feedback visual tras guardar.
- No se implementa en el alcance actual un historial de 7/30/90 dias ni notificacion push.

## Estado del frontend

- `frontend/src/features/nutricion/pages/MiNutricionPage.tsx` sigue mostrando "En construccion".
- `frontend/src/features/vinculos/pages/PerfilBoxeadorPage.tsx` sigue mostrando "En construccion" en las pestanas Entrenamientos, Nutricion y Evolucion.

## Validacion y entorno

- `npm run build` del backend termino con exit code 0.
- No se ejecutaron pruebas: se acordó dejarlas para la siguiente etapa.
- El backend declara Node.js `>=24.9`; el entorno usado en esta sesion era Node `22.18.0` y npm mostro advertencias de engine.
- El esquema usa sincronizacion TypeORM solo en desarrollo; el proyecto aun no tiene migraciones configuradas. La nueva columna `aprobada` necesita una migracion antes de desplegar con sincronizacion desactivada.

## Siguiente paso sugerido

1. Implementar la pestaña Nutricion del perfil del entrenador usando el resumen diario existente.
2. Implementar la experiencia del boxeador para HU-13/HU-14.
3. Con Node >=24.9, correr build y pruebas del modulo Monitoreo.
4. Definir y agregar la migracion de `referencias_nutricionales.aprobada` antes de despliegue fuera de desarrollo.
