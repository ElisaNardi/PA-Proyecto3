import { inicioDelDiaSiguiente, ZONA_HORARIA_POR_DEFECTO } from "../../../../shared/domain/services/dia-calendario";
import { FechaPesajeInvalidaException, ValoresNutricionalesNegativosException } from "../exceptions";
import { ReferenciaNutricional } from "../entities/referencia-nutricional.entity";
import { CantidadNutricional } from '../value-objects';

interface CalcularReferenciaInput {
    objetivoId: number;
    pesoActual: number;
    pesoObjetivo: number | null;
    fechaInicio: Date;
    fechaPesaje: Date;
}

interface ReconstruirReferenciaInput {
    id: number;
    objetivoId: number;
    caloriasDiarias: number;
    proteinas: number;
    carbohidratos: number;
    grasas: number;
    fechaInicio: Date;
    fechaFin: Date | null;
    fechaPesaje: Date;
    aprobada?: boolean;
}

interface CrearReferenciaAjustadaInput {
    objetivoId: number;
    caloriasDiarias: number;
    proteinas: number;
    carbohidratos: number;
    grasas: number;
    fechaInicio: Date;
    fechaPesaje: Date;
}

export class ReferenciasNutricionalesFactory {
    static crearAjustada(input: CrearReferenciaAjustadaInput): ReferenciaNutricional {
        return new ReferenciaNutricional(
            null,
            input.objetivoId,
            CantidadNutricional.crear(input.caloriasDiarias),
            CantidadNutricional.crear(input.proteinas),
            CantidadNutricional.crear(input.carbohidratos),
            CantidadNutricional.crear(input.grasas),
            input.fechaInicio,
            null,
            input.fechaPesaje,
            false
        );
    }

    /**
     * La fecha de pesaje debe ser posterior a hoy. Solo se valida; no interviene en el cálculo.
     * (crearAjustada y reconstruir no la revalidan: la fecha ya fue aceptada al crear la original.)
     */
    static calcular(input: CalcularReferenciaInput, ahora: Date = new Date(), zona: string = ZONA_HORARIA_POR_DEFECTO): ReferenciaNutricional {
        if (input.fechaPesaje < inicioDelDiaSiguiente(ahora, zona)) {
            throw new FechaPesajeInvalidaException();
        }
        const caloriasBase = Math.round(input.pesoActual * 31);
        const caloriasDiarias = input.pesoObjetivo === null || input.pesoObjetivo === input.pesoActual
            ? caloriasBase
            : input.pesoObjetivo < input.pesoActual
                ? caloriasBase - 450
                : caloriasBase + 350;
        const proteinas = Math.round(input.pesoActual * 2);
        const carbohidratos = Math.round(caloriasDiarias * 0.45 / 4);
        const grasas = Math.round(caloriasDiarias * 0.25 / 9);

        if ([caloriasDiarias, proteinas, carbohidratos, grasas].some(valor => valor < 0)) {
            throw new ValoresNutricionalesNegativosException();
        }

        return new ReferenciaNutricional(
            null,
            input.objetivoId,
            CantidadNutricional.crear(caloriasDiarias),
            CantidadNutricional.crear(proteinas),
            CantidadNutricional.crear(carbohidratos),
            CantidadNutricional.crear(grasas),
            input.fechaInicio,
            null,
            input.fechaPesaje,
            false
        );
    }

    static reconstruir(input: ReconstruirReferenciaInput): ReferenciaNutricional {
        return new ReferenciaNutricional(
            input.id,
            input.objetivoId,
            CantidadNutricional.reconstituir(input.caloriasDiarias),
            CantidadNutricional.reconstituir(input.proteinas),
            CantidadNutricional.reconstituir(input.carbohidratos),
            CantidadNutricional.reconstituir(input.grasas),
            input.fechaInicio,
            input.fechaFin,
            input.fechaPesaje,
            input.aprobada ?? true
        );
    }
}