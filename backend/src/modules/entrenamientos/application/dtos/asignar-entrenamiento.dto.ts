import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, ArrayMaxSize, ValidateNested, MaxLength } from 'class-validator';
import { FechaEstricta } from '../../../../shared/application/validation';
import { Type } from 'class-transformer';
import { TipoEntrenamiento } from '../../domain/enums';
import { CrearObjetivoDto } from './crear-objetivo.dto';
import { RangoDecimal } from '../../../../shared/application/validation';
import { ENTERO_MAXIMO } from '../../../../shared/domain/constants';
import { MAXIMOS_ARREGLOS, RANGOS_EJERCICIO } from '../../domain/constants';

const { series, repeticiones, duracionSegundos, peso } = RANGOS_EJERCICIO;

export class CrearEjercicioDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    descripcion!: string;

    @RangoDecimal(series.min, series.max, { nombre: 'La cantidad de series', decimales: 0 })
    series!: number;

    @IsOptional()
    @RangoDecimal(repeticiones.min, repeticiones.max, { nombre: 'La cantidad de repeticiones', decimales: 0 })
    repeticiones?: number | null;

    @IsOptional()
    @RangoDecimal(duracionSegundos.min, duracionSegundos.max, { nombre: 'La duración', unidad: 'segundos', decimales: 0 })
    duracionSegundos?: number | null;

    @IsOptional()
    @RangoDecimal(peso.min, peso.max, { nombre: 'El peso', unidad: 'kg' })
    peso?: number | null;
}

export class CrearRutinaDto {
    @IsArray()
    @ArrayMaxSize(MAXIMOS_ARREGLOS.ejerciciosPorRutina, { message: `Una rutina no puede tener más de ${MAXIMOS_ARREGLOS.ejerciciosPorRutina} ejercicios` })
    @ValidateNested({ each: true }) //validar cada elemento
    @Type(() => CrearEjercicioDto)
    ejercicios!: CrearEjercicioDto[];
}

export class AsignarEntrenamientoDto {
    @RangoDecimal(1, ENTERO_MAXIMO, { nombre: 'El id del boxeador', decimales: 0 })
    boxeadorId!: number;

    @IsEnum(TipoEntrenamiento)
    tipoEntrenamiento!: TipoEntrenamiento;

    @FechaEstricta()
    fechaInicio!: string;

    @IsOptional()
    @FechaEstricta()
    fechaFin?: string | null;

    @IsOptional()
    @FechaEstricta()
    fechaPelea?: string | null;

    @IsArray()
    @ArrayMaxSize(MAXIMOS_ARREGLOS.rutinas, { message: `Un entrenamiento no puede tener más de ${MAXIMOS_ARREGLOS.rutinas} rutinas` })
    @ValidateNested({ each: true })
    @Type(() => CrearRutinaDto)
    rutinas!: CrearRutinaDto[];

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(MAXIMOS_ARREGLOS.objetivos, { message: `Un entrenamiento no puede tener más de ${MAXIMOS_ARREGLOS.objetivos} objetivos` })
    @ValidateNested({ each: true })
    @Type(() => CrearObjetivoDto)
    objetivos?: CrearObjetivoDto[];
}
