import { TipoEntrenamiento } from '../../../core/types/enums';
import { hoyISO, sumarAniosISO } from '../../../shared/utils/fechas';
import { primerError, validarFechaRequerida, validarRango, validarTexto, type Rango } from '../../../shared/utils/validacion';
import type { EjercicioNuevo, Planificacion } from '../api/entrenamientos.api';
import {
  ANIOS_MAXIMOS_FECHAS, LONGITUDES_ENTRENAMIENTO, MAXIMOS_ARREGLOS, RANGO_PESO_OBJETIVO, RANGOS_EJERCICIO,
} from './limites-entrenamiento';

const enteros = { decimales: 0 } as const;

/** Valida un ejercicio de planificación con los mismos mensajes que el backend. */
export function validarEjercicio(e: EjercicioNuevo, numero?: number): string | null {
  const error = primerError(
    validarTexto(e.nombre, 'El nombre del ejercicio', LONGITUDES_ENTRENAMIENTO.nombreEjercicio),
    validarTexto(e.descripcion, 'La descripción del ejercicio', LONGITUDES_ENTRENAMIENTO.descripcionEjercicio),
    validarRango(e.series, RANGOS_EJERCICIO.series, 'La cantidad de series', enteros),
    e.duracionSegundos !== null
      ? validarRango(e.duracionSegundos, RANGOS_EJERCICIO.duracionSegundos, 'La duración', enteros)
      : validarRango(e.repeticiones ?? NaN, RANGOS_EJERCICIO.repeticiones, 'La cantidad de repeticiones', enteros),
    e.peso !== null ? validarRango(e.peso, RANGOS_EJERCICIO.peso, 'El peso') : null,
  );
  return error && numero !== undefined ? `Ejercicio ${numero}: ${error}` : error;
}

export function validarEjercicios(ejercicios: EjercicioNuevo[]): string | null {
  if (ejercicios.length > MAXIMOS_ARREGLOS.ejerciciosPorRutina) {
    return `Una rutina no puede tener más de ${MAXIMOS_ARREGLOS.ejerciciosPorRutina} ejercicios`;
  }
  return primerError(...ejercicios.map((e, i) => validarEjercicio(e, i + 1)));
}

export function validarObjetivo(descripcion: string, pesoObjetivo: number | null): string | null {
  return primerError(
    validarTexto(descripcion, 'La descripción del objetivo', LONGITUDES_ENTRENAMIENTO.descripcionObjetivo),
    pesoObjetivo !== null ? validarRango(pesoObjetivo, RANGO_PESO_OBJETIVO, 'El peso objetivo') : null,
  );
}

export function validarResultado(
  r: { pesoRealizado: number | null; repeticionesRealizadas: number | null; segundosRealizados: number | null },
): string | null {
  const opcional = (valor: number | null, rango: Rango, nombre: string, decimales: number) =>
    valor === null ? null : validarRango(valor, rango, nombre, { decimales });
  return primerError(
    opcional(r.pesoRealizado, RANGOS_EJERCICIO.pesoRealizado, 'El peso realizado', 2),
    opcional(r.repeticionesRealizadas, RANGOS_EJERCICIO.repeticionesRealizadas, 'La cantidad de repeticiones realizadas', 0),
    opcional(r.segundosRealizados, RANGOS_EJERCICIO.segundosRealizados, 'La cantidad de segundos realizados', 0),
  );
}

/** Fecha más lejana admitida (hoy + 2 años) para los inputs de fecha del plan. */
export const fechaMaximaPlan = (hoy: string = hoyISO()): string => sumarAniosISO(hoy, ANIOS_MAXIMOS_FECHAS);

/**
 * Mismas reglas de fechas que el backend (Entrenamiento.validarFechas):
 * ninguna fecha supera los 2 años desde hoy, fin ≥ inicio y, en PRE_PELEA, pelea obligatoria y ≥ fin (o ≥ inicio sin fin).
 */
export function validarFechasPlan(plan: Planificacion, hoy: string = hoyISO()): string | null {
  const limite = fechaMaximaPlan(hoy);
  const { fechaInicio, fechaFin, fechaPelea } = plan;
  return primerError(
    validarFechaRequerida(fechaInicio, 'La fecha de inicio'),
    fechaFin ? validarFechaRequerida(fechaFin, 'La fecha de fin') : null,
    fechaPelea ? validarFechaRequerida(fechaPelea, 'La fecha de pelea') : null,
    fechaInicio > limite ? `La fecha de inicio no puede superar los ${ANIOS_MAXIMOS_FECHAS} años desde hoy` : null,
    fechaFin && fechaFin > limite ? `La fecha de fin no puede superar los ${ANIOS_MAXIMOS_FECHAS} años desde hoy` : null,
    fechaPelea && fechaPelea > limite ? `La fecha de pelea no puede superar los ${ANIOS_MAXIMOS_FECHAS} años desde hoy` : null,
    fechaFin && fechaFin < fechaInicio ? 'La fecha de fin no puede ser anterior a la de inicio' : null,
    plan.tipoEntrenamiento === TipoEntrenamiento.PRE_PELEA && !fechaPelea
      ? 'El entrenamiento pre-pelea requiere una fecha de pelea'
      : null,
    plan.tipoEntrenamiento === TipoEntrenamiento.PRE_PELEA && fechaPelea && fechaPelea < (fechaFin ?? fechaInicio)
      ? 'La fecha de pelea no puede ser anterior a la preparación'
      : null,
  );
}

export function validarCantidades(rutinas: number, objetivos: number): string | null {
  return primerError(
    rutinas > MAXIMOS_ARREGLOS.rutinas ? `Un entrenamiento no puede tener más de ${MAXIMOS_ARREGLOS.rutinas} rutinas` : null,
    objetivos > MAXIMOS_ARREGLOS.objetivos ? `Un entrenamiento no puede tener más de ${MAXIMOS_ARREGLOS.objetivos} objetivos` : null,
  );
}

