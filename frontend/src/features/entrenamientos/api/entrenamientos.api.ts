import { api } from '../../../core/api/api';
import type { EntrenamientoDetalle, EntrenamientoResumen,} from '../types/entrenamiento.types';
import type { TipoEntrenamiento } from '../../../core/types/enums';
import type { EjercicioDetalle, Objetivo } from '../types/entrenamiento.types';

export async function listarEntrenamientos(boxeadorId?: number) {
  const { data } = await api.get<EntrenamientoResumen[]>('/entrenamientos', {
    params: { boxeadorId },
  });

  return data;
}

export async function obtenerEntrenamiento(idEntrenamiento: number) {
  const { data } = await api.get<EntrenamientoDetalle>(
    `/entrenamientos/${idEntrenamiento}`,
  );

  return data;
}

// El entrenador envía solo los campos de planificación del ejercicio.
export type EjercicioNuevo = Pick<
  EjercicioDetalle,
  'nombre' | 'descripcion' | 'series' | 'repeticiones' | 'duracionSegundos' | 'peso'
>;

export interface Planificacion {
  tipoEntrenamiento: TipoEntrenamiento;
  fechaInicio: string;
  fechaFin: string | null;
  fechaPelea: string | null;
}

type RutinaNueva = { ejercicios: EjercicioNuevo[] };
type DatosObjetivo = Omit<Objetivo, 'idObjetivo'>;

export interface CambiosRutina {
  ejerciciosNuevos: EjercicioNuevo[];
  ejerciciosAEditar: (EjercicioNuevo & { idEjercicio: number })[];
  ejerciciosAEliminar: number[];
}

export interface ResultadoReal {
  pesoRealizado: number | null;
  repeticionesRealizadas: number | null;
  segundosRealizados: number | null;
}

// HU-01. El cliente HTTP compartido ya adjunta el token del entrenador.
export function asignarPlan(
  boxeadorId: number, plan: Planificacion, rutinas: RutinaNueva[], objetivos: DatosObjetivo[] = [],
) {
  return api.post('/entrenamientos', { boxeadorId, ...plan, rutinas, objetivos });
}

// HU-02. El ID del objetivo distingue la edición de la creación.
export function guardarObjetivo(planId: number, datos: DatosObjetivo, objetivoId?: number) {
  const ruta = `/entrenamientos/${planId}/objetivos`;
  return objetivoId === undefined
    ? api.post(ruta, datos)
    : api.patch(`${ruta}/${objetivoId}`, datos);
}

// HU-04. El backend admite registrar resultados por ejercicio o completar toda la rutina.
export function registrarResultado(rutinaId: number, ejercicioId: number, datos: ResultadoReal) {
  return api.patch(`/rutinas/${rutinaId}/ejercicios/${ejercicioId}/cumplimiento`, {
    ...datos,
    completado: true,
  });
}

export function completarRutina(rutinaId: number) {
  return api.patch(`/rutinas/${rutinaId}/cumplimiento`, { completado: true });
}

// HU-05. Cada operación usa la ruta del recurso que cambia.
export function ajustarPlan(planId: number, datos: Planificacion) {
  return api.patch(`/entrenamientos/${planId}`, datos);
}

export function agregarRutina(planId: number, ejercicios: EjercicioNuevo[]) {
  return api.post(`/entrenamientos/${planId}/rutinas`, { ejercicios });
}

export function modificarRutina(rutinaId: number, cambios: CambiosRutina) {
  return api.patch(`/rutinas/${rutinaId}`, cambios);
}

export function eliminarRutina(rutinaId: number) {
  return api.delete(`/rutinas/${rutinaId}`);
}
