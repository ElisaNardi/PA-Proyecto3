import { IsString, IsNotEmpty, IsOptional, ValidateIf, MaxLength } from 'class-validator';

import { RangoDecimal } from '../../../../shared/application/validation';
// El peso objetivo usa el mismo rango que el peso corporal de las mediciones.
import { RANGOS_MEDICION } from '../../../monitoreo/domain/constants';


// Define los datos que pueden modificarse de un objetivo.
// Al utilizar PATCH, no es obligatorio enviar todos los atributos.

export class ModificarObjetivoDto {

    // Validar la descripción únicamente cuando se proporciona.
    // No permite que se envíe null como descripción.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    descripcion?: string;

    // Permite modificar el peso o eliminarlo enviando null.
    @IsOptional()
    @RangoDecimal(RANGOS_MEDICION.peso.min, RANGOS_MEDICION.peso.max, { nombre: 'El peso objetivo', unidad: RANGOS_MEDICION.peso.unidad })
    pesoObjetivo?: number | null;
}