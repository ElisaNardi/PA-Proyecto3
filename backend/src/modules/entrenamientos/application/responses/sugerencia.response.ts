import { EstadoSugerencia } from '../../domain/enums';

export interface SugerenciaEnviadaResponse {
    idSugerencia: number;
    texto: string;
    estado: EstadoSugerencia;
}

export interface SugerenciaResponse extends SugerenciaEnviadaResponse {
    boxeadorId: number;
    nombreBoxeador: string;
    fechaEnvio: Date | null;
    fechaResolucion: Date | null;
}

export interface SugerenciaResueltaResponse {
    idSugerencia: number;
    estado: EstadoSugerencia;
}
