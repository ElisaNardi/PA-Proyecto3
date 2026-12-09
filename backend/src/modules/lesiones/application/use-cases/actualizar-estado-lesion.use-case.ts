import { ForbiddenException, Inject, Injectable } from "@nestjs/common";

import { type IUnitOfWork, UNIT_OF_WORK_TOKEN } from "../../../../shared/application/unit-of-work";

import { type ILesionesRepository, LESIONES_REPOSITORY_TOKEN } from "../../domain/ports";
import { EstadoLesion } from "../../domain/enums";

import { ActualizarEstadoLesionDto } from "../dtos";
import { ActualizarEstadoLesionResponse } from "../responses";
import { LesionesResponseMapper } from "../mappers";
import { LesionNoEncontradaException } from "../exceptions";

@Injectable()
export class ActualizarEstadoLesionUseCase {
    constructor(
        @Inject(LESIONES_REPOSITORY_TOKEN)
        private readonly repo: ILesionesRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork
    ) {}

    async execute(idLesion: number, idBoxeadorAutenticado: number, dto: ActualizarEstadoLesionDto): Promise<ActualizarEstadoLesionResponse> {
        return this.uow.runInTransaction(async () => {
            // Se lee con bloqueo de escritura dentro de la transacción: dos cambios simultáneos se serializan y
            // el segundo ve el estado ya cambiado (409) en lugar de duplicar el cambio de estado.
            const lesion = await this.repo.findById(idLesion, true);
            if (!lesion) {
                throw new LesionNoEncontradaException();
            }

            if (lesion.getBoxeadorId() !== idBoxeadorAutenticado) {
                throw new ForbiddenException();
            }

            if (dto.estado === EstadoLesion.ACTIVA) {
                lesion.marcarActiva();
            } else {
                lesion.marcarRecuperada();
            }

            const lesionGuardada = await this.repo.save(lesion);
            return LesionesResponseMapper.toActualizarEstadoResponse(lesionGuardada);
        });
    }
}
