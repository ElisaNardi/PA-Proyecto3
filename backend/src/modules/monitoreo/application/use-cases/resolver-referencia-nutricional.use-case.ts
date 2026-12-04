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

        const guardada = await this.uow.runInTransaction(async () => {
            const vigentes = await this.referenciasRepository.findVigentesByBoxeadorId(idBoxeador);
            for (const vigente of vigentes) {
            vigente.cerrarVigencia(fechaResolucion);
                await this.referenciasRepository.save(vigente);
            }

            const pendientes = await this.referenciasRepository.findPendientesByBoxeadorId(idBoxeador);
            for (const pendiente of pendientes) {
                if (pendiente.getId() !== idReferencia) {
                    pendiente.cerrarVigencia(fechaResolucion);
                    await this.referenciasRepository.save(pendiente);
                }
            }

            if (dto.accion === AccionReferenciaNutricional.APROBAR) {
                referencia.aprobar();
                return this.referenciasRepository.save(referencia);
            }

            const { caloriasDiarias, proteinas, carbohidratos, grasas } = dto;
            if (
                caloriasDiarias === undefined || proteinas === undefined ||
                carbohidratos === undefined || grasas === undefined
            ) {
                throw new BadRequestException('Se requieren todos los valores para ajustar la referencia.');
            }

            referencia.cerrarVigencia(fechaResolucion);
            await this.referenciasRepository.save(referencia);
            const ajustada = ReferenciasNutricionalesFactory.crearAjustada({
                objetivoId: referencia.getObjetivoId(),
                caloriasDiarias,
                proteinas,
                carbohidratos,
                grasas,
                fechaInicio: fechaResolucion,
                fechaPesaje: referencia.getFechaPesaje()
            });
            ajustada.aprobar();
            return this.referenciasRepository.save(ajustada);
        });

        return ReferenciaNutricionalResponseMapper.toResponse(guardada);
    }
}