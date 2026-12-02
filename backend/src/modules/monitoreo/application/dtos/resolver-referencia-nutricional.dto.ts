import { IsEnum, IsNumber, Min, ValidateIf } from 'class-validator';

export enum AccionReferenciaNutricional {
    APROBAR = 'APROBAR',
    AJUSTAR = 'AJUSTAR'
}

export class ResolverReferenciaNutricionalDto {
    @IsEnum(AccionReferenciaNutricional)
    accion!: AccionReferenciaNutricional;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    caloriasDiarias?: number;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    proteinas?: number;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    carbohidratos?: number;

    @ValidateIf(dto => dto.accion === AccionReferenciaNutricional.AJUSTAR)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    grasas?: number;
}