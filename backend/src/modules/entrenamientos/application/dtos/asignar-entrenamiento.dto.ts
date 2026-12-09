import { IsString,IsNotEmpty, IsInt, IsPositive, IsNumber, IsOptional, IsEnum, IsDateString, IsArray, ValidateNested, MaxLength,Max, Matches} from 'class-validator';
import { Type } from 'class-transformer';
import { TipoEntrenamiento } from '../../domain/enums';
import { CrearObjetivoDto } from './crear-objetivo.dto';

export class CrearEjercicioDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    descripcion!: string;

    @IsInt()
    @IsPositive()
    series!: number;

    @IsOptional()
    @IsInt()
    @IsPositive()
    repeticiones?: number | null;

    @IsOptional()
    @IsInt()
    @IsPositive()
    duracionSegundos?: number | null;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    @Max(999.99)
    peso?: number | null;
}

export class CrearRutinaDto {
    @IsArray()
    @ValidateNested({ each: true }) //validar cada elemento
    @Type(() => CrearEjercicioDto)
    ejercicios!: CrearEjercicioDto[];
}

export class AsignarEntrenamientoDto {
    @IsInt()
    @IsPositive()
    boxeadorId!: number;

    @IsEnum(TipoEntrenamiento)
    tipoEntrenamiento!: TipoEntrenamiento;

    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    fechaInicio!: string;

    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    fechaFin?: string | null;

    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    fechaPelea?: string | null;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CrearRutinaDto)
    rutinas!: CrearRutinaDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CrearObjetivoDto)
    objetivos?: CrearObjetivoDto[];
}
