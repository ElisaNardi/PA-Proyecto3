import {IsOptional,IsEnum, IsDateString,ValidateIf,Matches} from 'class-validator';
import { TipoEntrenamiento } from '../../domain/enums';

// Datos modificables de la planificación general.
// Como se trata de PATCH, todos los atributos son opcionales.

export class AjustarEntrenamientoDto {

    // Permite cambiar el tipo de entrenamiento, pero no acepta null.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsEnum(TipoEntrenamiento)
    tipoEntrenamiento?: TipoEntrenamiento;

    // La fecha de inicio no puede eliminarse.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    fechaInicio?: string;

    // La fecha de fin puede modificarse o establecerse en null.
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    fechaFin?: string | null;

    // El dominio comprobará si esta fecha es obligatoria.
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    fechaPelea?: string | null;
}