import { IsEnum, ValidateIf } from 'class-validator';

import { RangoDecimal } from '../../../../shared/application/validation';

import { RANGOS_NUTRICION } from '../../domain/constants';

const { calorias, macronutriente } = RANGOS_NUTRICION;

export enum AccionReferenciaNutricional {
    APROBAR = 'APROBAR',
    AJUSTAR = 'AJUSTAR'
}

// Los valores solo se exigen (y validan) al AJUSTAR. El mínimo es el que exige el dominio (>= 0).
export class ResolverReferenciaNutricionalDto {
    @IsEnum(AccionReferenciaNutricional)
    accion!: AccionReferenciaNutricional;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @RangoDecimal(calorias.min, calorias.max, { nombre: 'La cantidad de calorías diarias', unidad: calorias.unidad })
    caloriasDiarias?: number;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @RangoDecimal(macronutriente.min, macronutriente.max, { nombre: 'La cantidad de proteínas', unidad: macronutriente.unidad })
    proteinas?: number;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @RangoDecimal(macronutriente.min, macronutriente.max, { nombre: 'La cantidad de carbohidratos', unidad: macronutriente.unidad })
    carbohidratos?: number;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @RangoDecimal(macronutriente.min, macronutriente.max, { nombre: 'La cantidad de grasas', unidad: macronutriente.unidad })
    grasas?: number;
}
