// Rangos admitidos para los datos numéricos de los ejercicios. Todos caben en su columna
// (int4 → 2147483647; numeric(5,2) → 999.99).
export const RANGOS_EJERCICIO = {
  series: { min: 1, max: 100 },
  repeticiones: { min: 1, max: 1000 },
  duracionSegundos: { min: 1, max: 86400 },
  peso: { min: 0.01, max: 500 },
  pesoRealizado: { min: 0, max: 500 },
  repeticionesRealizadas: { min: 0, max: 1000 },
  segundosRealizados: { min: 0, max: 86400 },
} as const;

// Las fechas del entrenamiento (inicio, fin y pelea) no pueden superar este margen desde hoy.
export const ANIOS_MAXIMOS_FECHAS = 2;

// Cantidad máxima de elementos por arreglo recibido en los DTOs.
export const MAXIMOS_ARREGLOS = {
  rutinas: 20,
  ejerciciosPorRutina: 50,
  objetivos: 20,
  ejerciciosAEliminar: 50,
} as const;
