import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

import { RangoDecimal } from '../../../../shared/application/validation';
// El peso objetivo usa el mismo rango que el peso corporal de las mediciones.
import { RANGO_PESO_CORPORAL } from '../../../../shared/domain/constants';

// Define y valida los datos que recibe el endpoint
// encargado de crear un objetivo.

export class CrearObjetivoDto {
    // La descripción es obligatoria y admite hasta 255 caracteres,
    // según la longitud definida en la columna ORM.
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    descripcion!: string;

    // El peso es opcional.
    // Si se proporciona, debe ser un número con hasta dos decimales.
    @IsOptional()
    @RangoDecimal(RANGO_PESO_CORPORAL.min, RANGO_PESO_CORPORAL.max, { nombre: 'El peso objetivo', unidad: RANGO_PESO_CORPORAL.unidad })
    pesoObjetivo?: number | null;
}