import { IsDateString, IsNumber, Min } from 'class-validator';

export class RegistrarConsumoDto {
    @IsDateString({ strict: true })
    fecha!: string;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    caloriasConsumidas!: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    proteinasConsumidas!: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    carbohidratosConsumidos!: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    grasasConsumidas!: number;
}