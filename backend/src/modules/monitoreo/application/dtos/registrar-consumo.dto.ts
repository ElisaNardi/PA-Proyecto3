import { RangoDecimal, FechaEstricta } from '../../../../shared/application/validation';

import { RANGOS_NUTRICION } from '../../domain/constants';

const { calorias, macronutriente } = RANGOS_NUTRICION;

export class RegistrarConsumoDto {
    @FechaEstricta({ message: 'La fecha debe tener formato YYYY-MM-DD (sin hora)' })
    fecha!: string;

    @RangoDecimal(calorias.min, calorias.max, { nombre: 'La cantidad de calorías consumidas', unidad: calorias.unidad })
    caloriasConsumidas!: number;

    @RangoDecimal(macronutriente.min, macronutriente.max, { nombre: 'La cantidad de proteínas consumidas', unidad: macronutriente.unidad })
    proteinasConsumidas!: number;

    @RangoDecimal(macronutriente.min, macronutriente.max, { nombre: 'La cantidad de carbohidratos consumidos', unidad: macronutriente.unidad })
    carbohidratosConsumidos!: number;

    @RangoDecimal(macronutriente.min, macronutriente.max, { nombre: 'La cantidad de grasas consumidas', unidad: macronutriente.unidad })
    grasasConsumidas!: number;
}
