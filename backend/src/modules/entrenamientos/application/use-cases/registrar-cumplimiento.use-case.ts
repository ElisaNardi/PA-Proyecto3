import { Inject, Injectable } from '@nestjs/common';
import { type IUnitOfWork,UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { RegistrarCumplimientoDto } from'../dtos/registrar-cumplimiento.dto';
import { CumplimientoEjercicioResponse } from'../responses/entrenamiento.response';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';

@Injectable()
export class RegistrarCumplimientoUseCase {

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
        ejercicioId: number,
        boxeadorId: number,
        dto: RegistrarCumplimientoDto
    ): Promise<CumplimientoEjercicioResponse> {

        return this.uow.runInTransaction(async () => {

            // 1. Buscar y bloquear el entrenamiento de la rutina.
            const entrenamiento =
                await this.finder.findByRutinaOrFail(
                    rutinaId,
                    true
                );

            // 2. Comprobar que pertenezca al boxeador autenticado.
            this.accesoValidator.validarBoxeador(
                entrenamiento,
                boxeadorId
            );

            // 3. Buscar la rutina y el ejercicio correspondiente.
            const rutina = this.finder.buscarRutina(
                entrenamiento,
                rutinaId
            );

            const ejercicio = this.finder.buscarEjercicio(
                rutina,
                ejercicioId
            );

            // 4. Registrar el cumplimiento en el dominio.
            // Conservar valores anteriores cuando no se envían.
            ejercicio.completar({

                pesoRealizado:
                    dto.pesoRealizado === undefined
                        ? ejercicio.getPesoRealizado()
                        : dto.pesoRealizado,

                repeticionesRealizadas:
                    dto.repeticionesRealizadas === undefined
                        ? ejercicio.getRepeticionesRealizadas()
                        : dto.repeticionesRealizadas,

                segundosRealizados:
                    dto.segundosRealizados === undefined
                        ? ejercicio.getSegundosRealizados()
                        : dto.segundosRealizados
            });

            // 5. Persistir los cambios en la base de datos.
            const actualizado = await this.repo.update(
                entrenamiento
            );

            // 6. Recuperar el ejercicio actualizado.
            const rutinaActualizada = this.finder.buscarRutina(
                actualizado,
                rutinaId
            );

            const ejercicioActualizado =
                this.finder.buscarEjercicio(
                    rutinaActualizada,
                    ejercicioId
                );

            // 7. Devolver el cumplimiento registrado.
            return EntrenamientosResponseMapper
                .toCumplimientoResponse(ejercicioActualizado);
        });
    }
}