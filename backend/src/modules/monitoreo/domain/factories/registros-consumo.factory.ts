import { inicioDelDiaSiguiente, ZONA_HORARIA_POR_DEFECTO } from '../../../../shared/domain/services/dia-calendario';
import { RegistroConsumo } from '../entities';
import { FechaConsumoFuturaException } from '../exceptions';
import { CantidadNutricional } from '../value-objects';

interface CrearRegistroConsumoInput {
    boxeadorId: number;
    fecha: Date;
    caloriasConsumidas: number;
    proteinasConsumidas: number;
    carbohidratosConsumidos: number;
    grasasConsumidas: number;
}

interface ReconstruirRegistroConsumoInput extends CrearRegistroConsumoInput {
    id: number;
}

export class RegistrosConsumoFactory {
    /** Creación: valida que la fecha no sea posterior a hoy (en `zona`). Al reconstruir no se revalida. */
    static crear(input: CrearRegistroConsumoInput, ahora: Date = new Date(), zona: string = ZONA_HORARIA_POR_DEFECTO): RegistroConsumo {
        if (input.fecha >= inicioDelDiaSiguiente(ahora, zona)) {
            throw new FechaConsumoFuturaException();
        }
        return new RegistroConsumo(
            null,
            input.boxeadorId,
            input.fecha,
            CantidadNutricional.crear(input.caloriasConsumidas),
            CantidadNutricional.crear(input.proteinasConsumidas),
            CantidadNutricional.crear(input.carbohidratosConsumidos),
            CantidadNutricional.crear(input.grasasConsumidas)
        );
    }

    static reconstruir(input: ReconstruirRegistroConsumoInput): RegistroConsumo {
        return new RegistroConsumo(
            input.id,
            input.boxeadorId,
            input.fecha,
            CantidadNutricional.reconstituir(input.caloriasConsumidas),
            CantidadNutricional.reconstituir(input.proteinasConsumidas),
            CantidadNutricional.reconstituir(input.carbohidratosConsumidos),
            CantidadNutricional.reconstituir(input.grasasConsumidas)
        );
    }
}