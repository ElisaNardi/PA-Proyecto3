import {IsOptional,IsEnum, ValidateIf} from 'class-validator';
import { FechaEstricta } from '../../../../shared/application/validation';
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
    @FechaEstricta()
    fechaInicio?: string;

    // La fecha de fin puede modificarse o establecerse en null.
    @IsOptional()
    @FechaEstricta()
    fechaFin?: string | null;

    // El dominio comprobará si esta fecha es obligatoria.
    @IsOptional()
    @FechaEstricta()
    fechaPelea?: string | null;
}