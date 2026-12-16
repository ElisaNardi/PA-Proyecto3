import { IsArray, IsObject, ValidateIf, ValidateNested, ArrayUnique, ArrayMaxSize, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { RangoDecimal } from '../../../../shared/application/validation';
import { ENTERO_MAXIMO } from '../../../../shared/domain/constants';
import { MAXIMOS_ARREGLOS } from '../../domain/constants';
import { CrearEjercicioDto } from './asignar-entrenamiento.dto';

// Reutilizar los atributos y validaciones de CrearEjercicioDto.
// Agregamos el identificador porque el ejercicio ya existe.
export class EditarEjercicioDto extends CrearEjercicioDto {
    @RangoDecimal(1, ENTERO_MAXIMO, { nombre: 'El id del ejercicio', decimales: 0 })
    idEjercicio!: number;
}


// Datos necesarios para modificar los ejercicios de una rutina.
export class AjustarRutinaDto {

    // Ejercicios que se incorporarán a la rutina.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsArray()
    @ArrayMaxSize(MAXIMOS_ARREGLOS.ejerciciosPorRutina, { message: `No se pueden enviar más de ${MAXIMOS_ARREGLOS.ejerciciosPorRutina} ejercicios nuevos por vez` })
    @IsObject({ each: true })
    @ValidateNested({ each: true })
    @Type(() => CrearEjercicioDto)
    ejerciciosNuevos?: CrearEjercicioDto[];

    // Ejercicios existentes cuyos parámetros se modificarán.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsArray()
    @ArrayMaxSize(MAXIMOS_ARREGLOS.ejerciciosPorRutina, { message: `No se pueden enviar más de ${MAXIMOS_ARREGLOS.ejerciciosPorRutina} ejercicios a editar por vez` })
    @IsObject({ each: true })
    @ValidateNested({ each: true })
    @Type(() => EditarEjercicioDto)
    ejerciciosAEditar?: EditarEjercicioDto[];

    // Identificadores de ejercicios que deben eliminarse.
    @ValidateIf((_objeto, valor) => valor !== undefined)
    @IsArray()
    @ArrayMaxSize(MAXIMOS_ARREGLOS.ejerciciosAEliminar, { message: `No se pueden eliminar más de ${MAXIMOS_ARREGLOS.ejerciciosAEliminar} ejercicios por vez` })
    @ArrayUnique()
    @Min(1, { each: true, message: 'Los ids de ejercicios deben ser enteros entre 1 y 2147483647' })
    @Max(ENTERO_MAXIMO, { each: true, message: 'Los ids de ejercicios deben ser enteros entre 1 y 2147483647' })
    @IsInt({ each: true, message: 'Los ids de ejercicios deben ser enteros entre 1 y 2147483647' })
    ejerciciosAEliminar?: number[];
}