import { EstadoSugerencia } from '../enums';

export interface CrearSugerenciaInput {
    entrenadorId: number;
    boxeadorId: number;
    texto: string;
}

export interface ReconstruirSugerenciaInput extends CrearSugerenciaInput {
    id: number;
    estado: EstadoSugerencia;
    fechaEnvio: Date | null;
    fechaResolucion: Date | null;
}
