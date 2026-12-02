import { RegistroConsumo } from '../entities';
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
    static crear(input: CrearRegistroConsumoInput): RegistroConsumo {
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
            CantidadNutricional.crear(input.caloriasConsumidas),
            CantidadNutricional.crear(input.proteinasConsumidas),
            CantidadNutricional.crear(input.carbohidratosConsumidos),
            CantidadNutricional.crear(input.grasasConsumidas)
        );
    }
}