import { IsOptional, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { RangoDecimal } from '../../../../shared/application/validation';
import { ENTERO_MAXIMO } from '../../../../shared/domain/constants';
import { EstadoEntrenamiento } from '../../domain/enums';

// Parámetros opcionales que pueden llegar por la URL.
// Ejemplo: /entrenamientos?boxeadorId=7&estado=PENDIENTE

export class ConsultarEntrenamientosQueryDto {

    // El entrenador debe indicar qué boxeador quiere consultar.
    // El boxeador puede omitir este parámetro.
    @IsOptional()
    @Type(() => Number)
    @RangoDecimal(1, ENTERO_MAXIMO, { nombre: 'El id del boxeador', decimales: 0 })
    boxeadorId?: number;

    // Filtro opcional para distinguir entrenamientos realizados
    // de los que todavía están pendientes.
    @IsOptional()
    @IsEnum(EstadoEntrenamiento)
    estado?: EstadoEntrenamiento;
}