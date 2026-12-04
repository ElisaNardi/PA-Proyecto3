import { Inject, Injectable } from '@nestjs/common';
import {type IUnitOfWork,UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientosFactory } from'../../domain/factories/entrenamientos.factory';
import { CrearRutinaDto } from'../dtos/asignar-entrenamiento.dto';
import { AgregarRutinaResponse } from'../responses/entrenamiento.response';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { EntrenamientosInputMapper } from'../mappers/entrenamientos-input.mapper';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';

@Injectable()
export class AgregarRutinaUseCase {

    constructor(

        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,

        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,

        private readonly finder: EntrenamientoFinder,

        private readonly accesoValidator: AccesoEntrenamientoValidator

    ) {}

    async execute(
        entrenamientoId: number,
        entrenadorId: number,
        dto: CrearRutinaDto
    ): Promise<AgregarRutinaResponse> {

        return this.uow.runInTransaction(async () => {

            // 1. Recuperar el entrenamiento.
            const entrenamiento = await this.finder.findOrFail(
                entrenamientoId,
                true
            );

            // 2. Validar los permisos del entrenador.
            await this.accesoValidator.validarEntrenador(
                entrenamiento,
                entrenadorId
            );

            // 3. Registrar los IDs de las rutinas existentes.
            // Esto permitirá identificar la rutina recién creada.
            const idsAnteriores = new Set(
                entrenamiento.getRutinas().map(r => r.getId())
            );

            // 4. Transformar el DTO en un input del dominio.
            const input = EntrenamientosInputMapper.toRutinaInput(
                dto
            );

            // 5. Construir una rutina nueva.
            const nuevaRutina = EntrenamientosFactory.crearRutina(
                input
            );

            // 6. Asociar la rutina al entrenamiento existente.
            entrenamiento.agregarRutina(nuevaRutina);

            // 7. Persistir los cambios.
            const actualizado = await this.repo.update(
                entrenamiento
            );

            // 8. Identificar la rutina recién guardada.
            const rutinaGuardada = actualizado.getRutinas().find(
                rutina => !idsAnteriores.has(rutina.getId())
            );

            if (rutinaGuardada === undefined) {

                throw new Error(
                    'No se pudo recuperar la rutina recién creada'
                );
            }

            // 9. Construir la respuesta del contrato.
            return EntrenamientosResponseMapper
                .toAgregarRutinaResponse(
                    rutinaGuardada,
                    entrenamientoId
                );
        });
    }
}