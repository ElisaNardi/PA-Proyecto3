import { Inject, Injectable } from '@nestjs/common';
import { Entrenamiento, Rutina, Ejercicio } from'../../domain/entities';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientoNoEncontradoException } from'../exceptions/entrenamiento-no-encontrado.exception';
import { RutinaNoEncontradaException } from '../exceptions/rutina-no-encontrada.exception';
import { EjercicioNoEncontradoException } from'../exceptions/ejercicio-no-encontrado.exception';

@Injectable()
export class EntrenamientoFinder {

    constructor(
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository
    ) {}

    // Buscar un entrenamiento o lanzar una excepción si no existe.
    async findOrFail(
        id: number,
        bloquear = false
    ): Promise<Entrenamiento> {
        const entrenamiento = await this.repo.findById(
            id,
            bloquear
        );
        if (entrenamiento === null) {
            throw new EntrenamientoNoEncontradoException();
        }
        return entrenamiento;
    }

    // Buscar el entrenamiento al que pertenece una rutina.
    async findByRutinaOrFail(
        rutinaId: number,
        bloquear = false
    ): Promise<Entrenamiento> {
        const entrenamiento = await this.repo.findByRutinaId(
            rutinaId,
            bloquear
        );
        if (entrenamiento === null) {
            throw new RutinaNoEncontradaException();
        }
        return entrenamiento;
    }

    // Buscar una rutina dentro de un entrenamiento.
    buscarRutina(
        entrenamiento: Entrenamiento,
        rutinaId: number
    ): Rutina {
        const rutina = entrenamiento.getRutinas().find(
            r => r.getId() === rutinaId
        );
        if (rutina === undefined) {
            throw new RutinaNoEncontradaException();
        }
        return rutina;
    }

    // Buscar un ejercicio dentro de una rutina.
    buscarEjercicio(
        rutina: Rutina,
        ejercicioId: number
    ): Ejercicio {
        const ejercicio = rutina.getEjercicios().find(
            e => e.getId() === ejercicioId
        );
        if (ejercicio === undefined) {
            throw new EjercicioNoEncontradoException();
        }
        return ejercicio;
    }
}