import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { ZONA_HORARIA_TOKEN } from '../../../../shared/application/config';
import { UNIT_OF_WORK_TOKEN } from '../../../../shared/application/unit-of-work';
import type { IUnitOfWork } from '../../../../shared/application/unit-of-work';
import { REGISTROS_CONSUMO_REPOSITORY_TOKEN } from '../../domain/ports';
import type { IRegistrosConsumoRepository } from '../../domain/ports';
import { RegistrosConsumoFactory } from '../../domain/factories';
import { RegistrarConsumoDto } from '../dtos';
import { RegistroConsumoResponseMapper } from '../mappers';
import { RegistroConsumoResponse } from '../responses';

@Injectable()
export class RegistrarConsumoUseCase {
    constructor(
        @Inject(REGISTROS_CONSUMO_REPOSITORY_TOKEN)
        private readonly registrosRepository: IRegistrosConsumoRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,
        @Inject(ZONA_HORARIA_TOKEN)
        private readonly zona: string
    ) {}

    async execute(
        idBoxeadorRuta: number,
        idBoxeadorAutenticado: number,
        dto: RegistrarConsumoDto
    ): Promise<RegistroConsumoResponse> {
        if (idBoxeadorRuta !== idBoxeadorAutenticado) {
            throw new ForbiddenException();
        }

        const registro = RegistrosConsumoFactory.crear({
            boxeadorId: idBoxeadorRuta,
            fecha: new Date(`${dto.fecha}T00:00:00.000Z`),
            caloriasConsumidas: dto.caloriasConsumidas,
            proteinasConsumidas: dto.proteinasConsumidas,
            carbohidratosConsumidos: dto.carbohidratosConsumidos,
            grasasConsumidas: dto.grasasConsumidas
        }, new Date(), this.zona);

        return this.uow.runInTransaction(async () => {
            const guardado = await this.registrosRepository.save(registro);
            return RegistroConsumoResponseMapper.toResponse(guardado);
        });
    }
}