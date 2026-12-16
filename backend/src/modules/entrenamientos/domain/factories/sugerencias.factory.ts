import { Sugerencia } from '../entities';
import { EstadoSugerencia } from '../enums';
import type { CrearSugerenciaInput, ReconstruirSugerenciaInput } from '../inputs/sugerencia.input';

export class SugerenciasFactory {
    /** Toda sugerencia nace pendiente y sin fecha de resolución. */
    static crear(input: CrearSugerenciaInput, ahora: Date = new Date()): Sugerencia {
        return new Sugerencia(
            null,
            input.entrenadorId,
            input.boxeadorId,
            input.texto,
            EstadoSugerencia.PENDIENTE,
            ahora,
            null
        );
    }

    static reconstruir(input: ReconstruirSugerenciaInput): Sugerencia {
        return new Sugerencia(
            input.id,
            input.entrenadorId,
            input.boxeadorId,
            input.texto,
            input.estado,
            input.fechaEnvio,
            input.fechaResolucion
        );
    }
}
