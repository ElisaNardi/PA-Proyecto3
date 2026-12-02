import {CrearEjercicioDto,CrearRutinaDto} from '../dtos/asignar-entrenamiento.dto';
import type { CrearEjercicioInput } from '../../domain/inputs/crear-ejercicio.input';
import type { CrearRutinaInput } from'../../domain/inputs/crear-rutina.input';

// Transforma los datos externos en los tipos
// requeridos por el dominio.

export class EntrenamientosInputMapper {

    static toEjercicioInput(
        dto: CrearEjercicioDto
    ): CrearEjercicioInput {

        return {
            nombre: dto.nombre,
            descripcion: dto.descripcion,
            series: dto.series,

            // Normalizar valores opcionales a null.
            repeticiones: dto.repeticiones ?? null,

            duracionSegundos: dto.duracionSegundos ?? null,

            peso: dto.peso ?? null
        };
    }

    static toRutinaInput(
        dto: CrearRutinaDto
    ): CrearRutinaInput {

        return {
            ejercicios: dto.ejercicios.map(
                ejercicio => this.toEjercicioInput(ejercicio)
            )
        };
    }
}