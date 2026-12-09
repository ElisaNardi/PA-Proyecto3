import { RANGOS_MEDICION } from '../../mediciones/utils/rangos-medicion';

// IMPORTANTE: estos límites deben mantenerse sincronizados con los del backend:
//   - ejercicios, arreglos y fechas: backend/src/modules/entrenamientos/domain/constants/rangos-entrenamiento.ts
//   - textos (nombre 100, descripciones 255): backend/src/modules/entrenamientos/application/dtos/
//     (asignar-entrenamiento.dto.ts, crear-objetivo.dto.ts, modificar-objetivo.dto.ts)
//   - peso objetivo: es el peso corporal (backend/src/shared/domain/constants/rango-peso-corporal.ts),
//     el mismo rango que las mediciones (ver mediciones/utils/rangos-medicion.ts)
// Si cambian allá, hay que actualizarlos acá (y viceversa).
export const RANGOS_EJERCICIO = {
  series: { min: 1, max: 100 },
  repeticiones: { min: 1, max: 1000 },
  duracionSegundos: { min: 1, max: 86400, unidad: 'segundos' },
  peso: { min: 0.01, max: 500, unidad: 'kg' },
  pesoRealizado: { min: 0, max: 500, unidad: 'kg' },
  repeticionesRealizadas: { min: 0, max: 1000 },
  segundosRealizados: { min: 0, max: 86400, unidad: 'segundos' },
} as const;

export const RANGO_PESO_OBJETIVO = { ...RANGOS_MEDICION.peso, unidad: 'kg' } as const;

export const LONGITUDES_ENTRENAMIENTO = {
  nombreEjercicio: 100,
  descripcionEjercicio: 255,
  descripcionObjetivo: 255,
} as const;

export const MAXIMOS_ARREGLOS = {
  rutinas: 20,
  ejerciciosPorRutina: 50,
  objetivos: 20,
} as const;

// Las fechas del entrenamiento (inicio, fin y pelea) no pueden superar este margen desde hoy.
export const ANIOS_MAXIMOS_FECHAS = 2;
