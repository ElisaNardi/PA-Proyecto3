import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { ZONA_HORARIA_TOKEN } from '../../../../shared/application/config';
import { UNIT_OF_WORK_TOKEN } from '../../../../shared/application/unit-of-work';
import type { IUnitOfWork } from '../../../../shared/application/unit-of-work';
import { OBJETIVOS_QUERY_TOKEN } from '../../../entrenamientos/domain/ports';
import type { IObjetivosQuery } from '../../../entrenamientos/domain/ports';
import {
    MEDICIONES_FISICAS_QUERY_TOKEN,
    REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN
} from '../../domain/ports';
import type { IMedicionesFisicasQuery, IReferenciasNutricionalesRepository } from '../../domain/ports';
import { ReferenciasNutricionalesFactory } from '../../domain/factories';
import { CalcularReferenciaNutricionalDto } from '../dtos';
import { MedicionFisicaNoEncontradaException, ObjetivoNoEncontradoException } from '../exceptions';
import { ReferenciaNutricionalResponseMapper } from '../mappers';
import { ReferenciaNutricionalResponse } from '../responses';

@Injectable()
export class CalcularReferenciaNutricionalUseCase {
    constructor(
        @Inject(OBJETIVOS_QUERY_TOKEN)
        private readonly objetivosQuery: IObjetivosQuery,
        @Inject(MEDICIONES_FISICAS_QUERY_TOKEN)
        private readonly medicionesQuery: IMedicionesFisicasQuery,
        @Inject(REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN)
        private readonly referenciasRepository: IReferenciasNutricionalesRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,
        @Inject(ZONA_HORARIA_TOKEN)
        private readonly zona: string
    ) {}

    async execute(
        idBoxeadorRuta: number,
        idBoxeadorAutenticado: number,
        dto: CalcularReferenciaNutricionalDto
    ): Promise<ReferenciaNutricionalResponse> {
        if (idBoxeadorRuta !== idBoxeadorAutenticado) {
            throw new ForbiddenException();
        }

        const objetivo = await this.objetivosQuery.findByIdForBoxeador(dto.objetivoId, idBoxeadorRuta);
        if (!objetivo) throw new ObjetivoNoEncontradoException();

        const pesoActual = await this.medicionesQuery.findUltimoPeso(idBoxeadorRuta);
        if (pesoActual === null) throw new MedicionFisicaNoEncontradaException();

        const fechaInicio = new Date();
        const referencia = ReferenciasNutricionalesFactory.calcular({
            objetivoId: dto.objetivoId,
            pesoActual,
            pesoObjetivo: objetivo.pesoObjetivo,
            fechaInicio,
            fechaPesaje: new Date(`${dto.fechaPesaje}T00:00:00.000Z`)
        }, fechaInicio, this.zona);

        return this.uow.runInTransaction(async () => {
            // Serializa los cálculos simultáneos del mismo boxeador: el segundo espera a que el primero
            // confirme y recién entonces cierra las pendientes (incluida la que acaba de crear el primero).
            await this.referenciasRepository.bloquearBoxeador(idBoxeadorRuta);

            const pendientes = await this.referenciasRepository.findPendientesByBoxeadorId(idBoxeadorRuta);
            for (const pendiente of pendientes) {
                pendiente.cerrarVigencia(fechaInicio);
                await this.referenciasRepository.save(pendiente);
            }

            const guardada = await this.referenciasRepository.save(referencia);
            return ReferenciaNutricionalResponseMapper.toResponse(guardada);
        });
    }
}