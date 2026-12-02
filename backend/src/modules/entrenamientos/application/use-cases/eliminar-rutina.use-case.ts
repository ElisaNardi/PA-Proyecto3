import {Inject, Injectable, ConflictException} from '@nestjs/common';
import { type IUnitOfWork, UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {  type IEntrenamientosRepository,  ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientoSinRutinasException } from '../../domain/exceptions/entrenamiento-sin-rutinas.exception';
import { EntrenamientoFinder } from '../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from '../services/acceso-entrenamiento.validator';

@Injectable()
export class EliminarRutinaUseCase {

    constructor(

        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,

        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,

        private readonly finder: EntrenamientoFinder,

        private readonly accesoValidator: AccesoEntrenamientoValidator

    ) {}

    async execute(
        rutinaId: number,
        entrenadorId: number
    ): Promise<void> {

        return this.uow.runInTransaction(async () => {

            // 1. Recuperar el entrenamiento correspondiente.
            const entrenamiento =
                await this.finder.findByRutinaOrFail(
                    rutinaId,
                    true
                );

            // 2. Verificar los permisos.
            await this.accesoValidator.validarEntrenador(
                entrenamiento,
                entrenadorId
            );

            // 3. Buscar la rutina dentro del entrenamiento.
            const rutina = this.finder.buscarRutina(
                entrenamiento,
                rutinaId
            );

            // 4. Quitar la rutina respetando las reglas de negocio.
            try {

                entrenamiento.quitarRutina(rutina);

            } catch (error) {

                // El contrato establece HTTP 409 cuando
                // se intenta eliminar la última rutina.
                if (error instanceof EntrenamientoSinRutinasException) {

                    throw new ConflictException(
                        error.message
                    );
                }

                throw error;
            }

            // 5. Persistir el entrenamiento sin la rutina eliminada.
            await this.repo.update(entrenamiento);

            // No se devuelve ningún contenido.
        });
    }
}