import { BadRequestException, ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { UNIT_OF_WORK_TOKEN } from '../../../../shared/application/unit-of-work';
import type { IUnitOfWork } from '../../../../shared/application/unit-of-work';
import {
    REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN
} from '../../domain/ports';
import type { IReferenciasNutricionalesRepository } from '../../domain/ports';
import { ReferenciasNutricionalesFactory } from '../../domain/factories';
import { ResolverReferenciaNutricionalDto, AccionReferenciaNutricional } from '../dtos';
import {
    ReferenciaNutricionalNoEncontradaException,
    ReferenciaNutricionalYaResueltaException
} from '../exceptions';
import { ReferenciaNutricionalResponseMapper } from '../mappers';
import { ReferenciaNutricionalResponse } from '../responses';

@Injectable()
export class ResolverReferenciaNutricionalUseCase {
    constructor(
        @Inject(REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN)
        private readonly referenciasRepository: IReferenciasNutricionalesRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork
    ) {}

    async execute(
        idReferencia: number,
        idEntrenadorAutenticado: number,
        rolAutenticado: Rol,
        dto: ResolverReferenciaNutricionalDto
    ): Promise<ReferenciaNutricionalResponse> {
        if (rolAutenticado !== Rol.ENTRENADOR) throw new ForbiddenException();

        const resultado = await this.referenciasRepository.findByIdWithBoxeador(idReferencia);
        if (!resultado) throw new ReferenciaNutricionalNoEncontradaException();
        if (resultado.referencia.getFechaFin() !== null || resultado.referencia.estaAprobada()) {
            throw new ReferenciaNutricionalYaResueltaException();
        }

        const { referencia, idBoxeador, idEntrenador } = resultado;
        if (idEntrenador !== idEntrenadorAutenticado) throw new ForbiddenException();
        if (referencia.getId() === null) throw new ReferenciaNutricionalNoEncontradaException();
        const fechaResolucion = new Date();

        if (dto.accion === AccionReferenciaNutricional.AJUSTAR && (
            dto.caloriasDiarias === undefined || dto.proteinas === undefined ||
            dto.carbohidratos === undefined || dto.grasas === undefined
        )) {
            throw new BadRequestException('Se requieren todos los valores para ajustar la referencia.');
        }

        const guardada = await this.uow.runInTransaction(async () => {
            // Primer paso, atómico: reclamar la referencia con un UPDATE condicional (sigue pendiente).
            // Si otra resolución concurrente ya la cerró o aprobó, affected es 0 y se aborta sin
            // tocar nada más (la transacción se revierte).
            const reclamada = dto.accion === AccionReferenciaNutricional.APROBAR
                ? await this.referenciasRepository.aprobarSiPendiente(idReferencia)
                : await this.referenciasRepository.cerrarSiPendiente(idReferencia, fechaResolucion);
            if (!reclamada) throw new ReferenciaNutricionalYaResueltaException();

            // La referencia reclamada ya no está pendiente: se cierran las demás vigentes y pendientes,
            // salvo ella misma (si se aprobó ahora es la nueva vigente).
            const vigentes = await this.referenciasRepository.findVigentesByBoxeadorId(idBoxeador);
            const pendientes = await this.referenciasRepository.findPendientesByBoxeadorId(idBoxeador);
            for (const otra of [...vigentes, ...pendientes]) {
                if (otra.getId() === idReferencia) continue;
                otra.cerrarVigencia(fechaResolucion);
                await this.referenciasRepository.save(otra);
            }

            if (dto.accion === AccionReferenciaNutricional.APROBAR) {
                referencia.aprobar();
                return referencia;
            }

            // AJUSTAR: la referencia nueva se crea solo si el cierre condicional tuvo éxito.
            referencia.cerrarVigencia(fechaResolucion);
            const ajustada = ReferenciasNutricionalesFactory.crearAjustada({
                objetivoId: referencia.getObjetivoId(),
                caloriasDiarias: dto.caloriasDiarias!,
                proteinas: dto.proteinas!,
                carbohidratos: dto.carbohidratos!,
                grasas: dto.grasas!,
                fechaInicio: fechaResolucion,
                fechaPesaje: referencia.getFechaPesaje()
            });
            ajustada.aprobar();
            return this.referenciasRepository.save(ajustada);
        });

        return ReferenciaNutricionalResponseMapper.toResponse(guardada);
    }
}