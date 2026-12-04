# Estado de la Epica 5: Monitoreo nutricional

Actualizado: 2026-12-03

## Alcance acordado

En esta etapa se completaron cambios de backend y frontend para HU-13, HU-14 y el alcance reducido de HU-15. Las pruebas unitarias del módulo Monitoreo ya se ejecutaron con resultado verde.

HU-15 se redujo a: el entrenador vinculado consulta el resumen nutricional actual de su boxeador y puede aprobar o ajustar manualmente una referencia sugerida. No forman parte del alcance actual el historial de 7/30/90 días ni las notificaciones push.

## HU-13: Obtener referencia calórica

### Implementado en backend

- `POST /api/boxeadores/:idBoxeador/referencias-nutricionales`
- Solo lo puede invocar el boxeador autenticado sobre su propio ID.
- Valida que el objetivo pertenezca a un entrenamiento del boxeador y requiere una medicion fisica previa.
- Calcula calorias y macros con la formula que ya estaba en el prototipo.
- Guarda la referencia como sugerencia pendiente (`aprobada = false`) y reemplaza sugerencias pendientes anteriores sin cerrar la meta aprobada vigente.
- La respuesta incluye el ID, calorias diarias/semanales, macros, fecha de pesaje y estado de aprobacion.

### Implementado en frontend

- La pantalla del boxeador ofrece objetivos disponibles obtenidos desde sus entrenamientos.
- Permite elegir objetivo y fecha de pesaje y solicitar la referencia calórica.
- Muestra la sugerencia calculada junto con los macros y el estado de aprobación.

### Pendiente

- Confirmar la fórmula y sus rangos con la especificación funcional definitiva.

## HU-14: Registrar consumo

### Implementado en backend

- `POST /api/boxeadores/:idBoxeador/registros-consumo`
- Solo el boxeador autenticado puede registrar datos para su propio ID.
- Recibe fecha, calorias y gramos de proteinas, carbohidratos y grasas; permite cero y rechaza valores negativos.
- Cada request guarda una entrada fechada. Varias entradas pueden registrarse para una misma fecha.
- `GET /api/boxeadores/:idBoxeador/nutricion?fecha=YYYY-MM-DD` devuelve entradas, total diario, meta aprobada, sugerencia pendiente y comparacion diaria de calorias/macros.

### Implementado en frontend

- Permite registrar fecha, calorías y macros consumidos.
- Muestra los totales diarios, las entradas registradas y el progreso frente a la referencia vigente.

### Pendiente

- El contrato actual registra totales diarios, no comidas individuales. Ampliarlo solo si se decide distinguir desayuno, almuerzo, merienda o cena.
- `EN_RANGO` significa igualdad exacta porque no se definió una tolerancia.

## HU-15: Supervisar nutricion

### Implementado en backend

- La consulta `GET /api/boxeadores/:idBoxeador/nutricion` acepta al boxeador dueño o al entrenador actualmente vinculado.
- `PATCH /api/referencias-nutricionales/:idReferenciaNutricional` permite al entrenador resolver una sugerencia con `accion: APROBAR` o `accion: AJUSTAR` y los cuatro valores nutricionales.
- Verifica que la referencia pertenezca al boxeador del entrenador autenticado y que siga pendiente.
- Al aprobar, conserva los valores sugeridos. Al ajustar, cierra la sugerencia y la referencia aprobada anterior, crea una nueva meta aprobada y conserva la fecha de pesaje.
- Los cambios se guardan en una transaccion.

### Implementado en frontend

- La pestaña Nutrición del perfil del entrenador carga el resumen del boxeador vinculado.
- Presenta la referencia vigente, la sugerencia pendiente y el progreso diario.
- Permite aprobar la sugerencia o ajustarla manualmente con calorías y macros.
- El boxeador ve su sugerencia pendiente como "En revisión"; las acciones de aprobar/ajustar solo aparecen para el entrenador.
- Informa visualmente el resultado de aprobar o ajustar.

### Fuera del alcance actual

- Historial de 7/30/90 días.
- Notificación push al boxeador.

## Estado del frontend

- `frontend/src/features/nutricion/pages/MiNutricionPage.tsx` integra el panel nutricional del boxeador.
- La pestaña Nutrición de `PerfilBoxeadorPage.tsx` integra el panel del entrenador vinculado.
- Aún hay otros placeholders del perfil fuera de nutrición, según el avance de sus respectivas HU.

## Validacion y entorno

- `npm run build` del backend terminó con exit code 0.
- `npm run build` del frontend terminó con exit code 0.
- Las pruebas unitarias del módulo Monitoreo pasaron: 7 suites, 20 tests. Se ejecutaron con Node 26 portátil porque el Node global de Windows sigue en `22.18.0` y el backend requiere `>=24.9`.
- El esquema usa sincronizacion TypeORM solo en desarrollo; el proyecto aun no tiene migraciones configuradas. La nueva columna `aprobada` necesita una migracion antes de desplegar con sincronizacion desactivada.

## Siguiente paso sugerido

1. Añadir la migración de `referencias_nutricionales.aprobada` antes de desplegar con sincronización desactivada.
2. Ejecutar las pruebas del backend completo y continuar con cualquier corrección que aparezca.
3. Decidir posteriormente si se amplía HU-15 con historial de 7/30/90 días o notificaciones push.
