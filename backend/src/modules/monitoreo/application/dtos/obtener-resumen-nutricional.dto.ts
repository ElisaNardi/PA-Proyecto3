import { IsDateString, IsOptional } from 'class-validator';

export class ObtenerResumenNutricionalDto {
    @IsOptional()
    @IsDateString({ strict: true })
    fecha?: string;
}