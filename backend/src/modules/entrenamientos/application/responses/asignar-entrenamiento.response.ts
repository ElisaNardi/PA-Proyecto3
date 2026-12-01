//El DTO define qué datos recibimos. La Response define qué datos devolvemos al front

import { TipoEntrenamiento } from '../../domain/enums';

export interface AdvertenciaLesionResponse {
    tipo: 'LESION_ACTIVA';
    lesionId: number;
    zona: string;
    mensaje: string;
}

export interface EjercicioAsignadoResponse {
    idEjercicio: number;
    nombre: string;
    completado: boolean;
}

export interface RutinaAsignadaResponse {
    idRutina: number;
    ejercicios: EjercicioAsignadoResponse[];
}

export interface AsignarEntrenamientoResponse {
    idEntrenamiento: number;
    tipoEntrenamiento: TipoEntrenamiento;
    fechaInicio: string;
    fechaFin: string | null;
    fechaPelea: string | null;
    rutinas: RutinaAsignadaResponse[];
    advertencias: AdvertenciaLesionResponse[];
}