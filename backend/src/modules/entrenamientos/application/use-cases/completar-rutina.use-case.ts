import { Inject, Injectable } from '@nestjs/common';
import {type IUnitOfWork, UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { RutinaDetalleResponse } from'../responses/entrenamiento.response';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';

@Injectable()
export class CompletarRutinaUseCase {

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
        boxeadorId: number
    ): Promise<RutinaDetalleResponse> {

        return this.uow.runInTransaction(async () => {

            // 1. Obtener el entrenamiento propietario.
            const entrenamiento =
                await this.finder.findByRutinaOrFail(
                    rutinaId,
                    true
                );

            // 2. Verificar los permisos del boxeador.
            this.accesoValidator.validarBoxeador(
                entrenamiento,
                boxeadorId
            );

            // 3. Recuperar la rutina.
            const rutina = this.finder.buscarRutina(
                entrenamiento,
                rutinaId
            );

            // 4. Marcar todos sus ejercicios como realizados.
            // No se modifican los pesos ni repeticiones anteriores.
            rutina.completar();

            // 5. Persistir el agregado.
            const actualizado = await this.repo.update(
                entrenamiento
            );

            // 6. Devolver la rutina actualizada.
            return EntrenamientosResponseMapper.toRutinaDetalle(
                this.finder.buscarRutina(actualizado, rutinaId)
            );
        });
    }
}