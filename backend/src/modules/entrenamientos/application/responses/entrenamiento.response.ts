import {TipoEntrenamiento, EstadoEntrenamiento} from '../../domain/enums';
import { ObjetivoResponse } from './objetivo.response';
import {AdvertenciaLesionResponse} from './asignar-entrenamiento.response';

// HU-04: datos reales registrados por el boxeador.
export interface CumplimientoEjercicioResponse {
    idEjercicio: number;
    completado: boolean;
    pesoRealizado: number | null;
    repeticionesRealizadas: number | null;
    segundosRealizados: number | null;
}

// HU-03 y HU-05: detalle de un ejercicio.
export interface EjercicioDetalleResponse
    extends CumplimientoEjercicioResponse {
    nombre: string;
    descripcion: string;
    series: number;
    repeticiones: number | null;
    duracionSegundos: number | null;
    peso: number | null;
}

// HU-03: detalle de una rutina y sus ejercicios.
export interface RutinaDetalleResponse {
    idRutina: number;
    completada: boolean;
    ejercicios: EjercicioDetalleResponse[];
}

// HU-03: resumen para listar entrenamientos.
export interface EntrenamientoResumenResponse {
    idEntrenamiento: number;
    tipoEntrenamiento: TipoEntrenamiento;
    fechaInicio: string;
    fechaFin: string | null;
    fechaPelea: string | null;
    estado: EstadoEntrenamiento;
}

// HU-03: detalle completo de la planificación.
export interface EntrenamientoDetalleResponse
    extends EntrenamientoResumenResponse {
    puedeEditar: boolean;
    rutinas: RutinaDetalleResponse[];
    objetivos: ObjetivoResponse[];
}

// HU-05: entrenamiento actualizado con advertencias.
export interface AjustarEntrenamientoResponse
    extends EntrenamientoDetalleResponse {
    advertencias: AdvertenciaLesionResponse[];
}

// HU-05: respuesta al agregar una rutina.
export interface AgregarRutinaResponse {
    idRutina: number;
    entrenamientoId: number;
    ejercicios: {
        idEjercicio: number;
        nombre: string;
        completado: boolean;
    }[];
}

// HU-05: respuesta al modificar una rutina existente.
export interface AjustarRutinaResponse
    extends RutinaDetalleResponse {
    entrenamientoId: number;
}
