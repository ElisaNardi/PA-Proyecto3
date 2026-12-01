import {IsArray, IsInt, IsPositive, IsObject, ValidateIf, ValidateNested, ArrayUnique} from 'class-validator';
import { Type } from 'class-transformer';
import { CrearEjercicioDto } from
    './asignar-entrenamiento.dto';

// Reutilizar los atributos y validaciones de CrearEjercicioDto.
// Agregamos el identificador porque el ejercicio ya existe.
export class EditarEjercicioDto extends CrearEjercicioDto {
    @IsInt()
    @IsPositive()
    idEjercicio!: number;
}


// Datos necesarios para modificar los ejercicios de una rutina.
export class AjustarRutinaDto {

    // Ejercicios que se incorporarán a la rutina.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsArray()
    @IsObject({ each: true })
    @ValidateNested({ each: true })
    @Type(() => CrearEjercicioDto)
    ejerciciosNuevos?: CrearEjercicioDto[];

    // Ejercicios existentes cuyos parámetros se modificarán.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsArray()
    @IsObject({ each: true })
    @ValidateNested({ each: true })
    @Type(() => EditarEjercicioDto)
    ejerciciosAEditar?: EditarEjercicioDto[];

    // Identificadores de ejercicios que deben eliminarse.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    ejerciciosAEliminar?: number[];
}