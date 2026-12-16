import { Inject, Injectable } from '@nestjs/common';

import { AutorizacionValidator } from '../../../usuarios/application/services';

import { SugerenciaYaResueltaException } from '../../domain/exceptions';
import { type ISugerenciasRepository, SUGERENCIAS_REPOSITORY_TOKEN } from '../../domain/ports';

import { ResolverSugerenciaDto } from '../dtos/sugerencia.dto';
import { SugerenciaNoEncontradaException } from '../exceptions/sugerencia-no-encontrada.exception';
import { SugerenciasResponseMapper } from '../mappers/sugerencias-response.mapper';
import type { SugerenciaResueltaResponse } from '../responses/sugerencia.response';

@Injectable()
export class ResolverSugerenciaUseCase {
    constructor(
        @Inject(SUGERENCIAS_REPOSITORY_TOKEN)
        private readonly sugerencias: ISugerenciasRepository
    ) {}

    async execute(idSugerencia: number, entrenadorId: number, dto: ResolverSugerenciaDto): Promise<SugerenciaResueltaResponse> {
        const sugerencia = await this.sugerencias.findById(idSugerencia);
        if (!sugerencia) {
            throw new SugerenciaNoEncontradaException();
        }
        AutorizacionValidator.validar(sugerencia.getEntrenadorId(), entrenadorId);

        sugerencia.resolver(dto.estado);
        // La escritura también comprueba el estado, para evitar dos resoluciones simultáneas.
        if (!await this.sugerencias.resolverSiPendiente(sugerencia)) {
            throw new SugerenciaYaResueltaException();
        }
        return SugerenciasResponseMapper.toResuelta(sugerencia);
    }
}
