import { IsString,IsNotEmpty, IsInt, IsPositive, IsNumber, IsOptional, IsEnum, IsDateString, IsArray, ValidateNested, MaxLength,Max, Matches} from 'class-validator';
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
    @IsNumber({ maxDecimalPlaces: 2 })
    @Max(999.99)
    pesoObjetivo?: number | null;
}