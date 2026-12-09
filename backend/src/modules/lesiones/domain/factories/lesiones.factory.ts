import { inicioDeHoy, inicioDelDiaSiguiente, ZONA_HORARIA_POR_DEFECTO } from "../../../../shared/domain/services/dia-calendario";

import { EstadoLesion } from "../enums";
import { CrearLesionInput, ReconstruirLesionInput } from "../inputs";
import { CambioEstadoLesion, Lesion } from "../entities";
import { FechaLesionFuturaException, FechaLesionMuyAntiguaException } from "../exceptions";
import { ANIOS_MAXIMOS_ANTIGUEDAD_LESION } from "../constants";

export class LesionesFactory {
    /**
     * Creación: la fecha debe estar entre hace 30 años y hoy, con "hoy" calculado en `zona`.
     * Al reconstruir desde la base no se revalida.
     */
    static crear(input: CrearLesionInput, ahora: Date = new Date(), zona: string = ZONA_HORARIA_POR_DEFECTO): Lesion {
        if (input.fecha >= inicioDelDiaSiguiente(ahora, zona)) {
            throw new FechaLesionFuturaException();
        }
        const limiteInferior = inicioDeHoy(ahora, zona);
        limiteInferior.setUTCFullYear(limiteInferior.getUTCFullYear() - ANIOS_MAXIMOS_ANTIGUEDAD_LESION);
        if (input.fecha < limiteInferior) {
            throw new FechaLesionMuyAntiguaException();
        }

        const cambioEstado = CambioEstadoLesion.crear({ estadoNuevo: EstadoLesion.ACTIVA, fecha: input.fecha });
        return new Lesion(
            null,
            input.boxeadorId,
            input.descripcion,
            input.zona,
            input.gravedad,
            input.fecha,
            [cambioEstado]
        );
    }

    static reconstruir(input: ReconstruirLesionInput): Lesion {
        const cambiosEstado = input.cambiosEstado.map((cambio) => CambioEstadoLesion.reconstruir(cambio));
        return new Lesion(
            input.id,
            input.boxeadorId,
            input.descripcion,
            input.zona,
            input.gravedad,
            input.fecha,
            cambiosEstado
        );
    }
}
