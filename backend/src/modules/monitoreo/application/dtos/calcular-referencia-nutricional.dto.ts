import { IsDateString, IsInt, Min } from 'class-validator';

export class CalcularReferenciaNutricionalDto {
    @IsInt()
    @Min(1)
    objetivoId!: number;

    @IsDateString()
    fechaPesaje!: string;
}