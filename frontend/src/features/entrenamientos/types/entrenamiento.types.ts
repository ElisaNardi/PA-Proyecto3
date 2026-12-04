import type { TipoEntrenamiento } from '../../../core/types/enums';

export type EstadoEntrenamiento = 'PENDIENTE' | 'REALIZADO';

// El listado trae una fila por entrenamiento.
export interface EntrenamientoResumen {
  idEntrenamiento: number;
  tipoEntrenamiento: TipoEntrenamiento;
  fechaInicio: string;
  fechaFin: string | null;
  fechaPelea: string | null;
  estado: EstadoEntrenamiento;
}

export interface EjercicioDetalle {
  idEjercicio: number;
  nombre: string;
  descripcion: string;

  // Lo que planificó el entrenador.
  series: number;
  repeticiones: number | null;
  duracionSegundos: number | null;
  peso: number | null;

  // Lo que registró el boxeador.
  completado: boolean;
  pesoRealizado: number | null;
  repeticionesRealizadas: number | null;
  segundosRealizados: number | null;
}

export interface RutinaDetalle {
  idRutina: number;
  completada: boolean;
  ejercicios: EjercicioDetalle[];
}

export interface Objetivo {
  idObjetivo: number;
  descripcion: string;
  pesoObjetivo: number | null;
}

// El detalle incluye todo el resumen y agrega el contenido de la planificación.
export interface EntrenamientoDetalle extends EntrenamientoResumen {
  puedeEditar: boolean;
  rutinas: RutinaDetalle[];
  objetivos: Objetivo[];
}
