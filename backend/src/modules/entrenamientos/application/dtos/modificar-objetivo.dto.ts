import { IsString,IsNotEmpty, IsOptional, ValidateIf, MaxLength, IsNumber, Max } from 'class-validator';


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
    @IsNumber({ maxDecimalPlaces: 2 })
    @Max(999.99)
    pesoObjetivo?: number | null;
}