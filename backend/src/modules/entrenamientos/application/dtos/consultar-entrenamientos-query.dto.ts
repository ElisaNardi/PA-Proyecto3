import {IsOptional,IsInt,IsPositive,IsEnum} from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoEntrenamiento } from '../../domain/enums';

// Parámetros opcionales que pueden llegar por la URL.
// Ejemplo: /entrenamientos?boxeadorId=7&estado=PENDIENTE

export class ConsultarEntrenamientosQueryDto {

    // El entrenador debe indicar qué boxeador quiere consultar.
    // El boxeador puede omitir este parámetro.
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    boxeadorId?: number;

    // Filtro opcional para distinguir entrenamientos realizados
    // de los que todavía están pendientes.
    @IsOptional()
    @IsEnum(EstadoEntrenamiento)
    estado?: EstadoEntrenamiento;
}