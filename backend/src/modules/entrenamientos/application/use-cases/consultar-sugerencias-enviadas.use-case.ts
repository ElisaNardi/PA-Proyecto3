import { Inject, Injectable } from '@nestjs/common';

import { AutorizacionValidator } from '../../../usuarios/application/services';

import { type ISugerenciasRepository, SUGERENCIAS_REPOSITORY_TOKEN } from '../../domain/ports';

import { SugerenciasResponseMapper } from '../mappers/sugerencias-response.mapper';
import type { SugerenciaResponse } from '../responses/sugerencia.response';

@Injectable()
export class ConsultarSugerenciasEnviadasUseCase {
    constructor(
        @Inject(SUGERENCIAS_REPOSITORY_TOKEN)
        private readonly sugerencias: ISugerenciasRepository
    ) {}

    async execute(boxeadorIdRuta: number, boxeadorIdAutenticado: number): Promise<SugerenciaResponse[]> {
        AutorizacionValidator.validar(boxeadorIdRuta, boxeadorIdAutenticado);

        const sugerencias = await this.sugerencias.findByFiltro({ boxeadorId: boxeadorIdRuta });
        return sugerencias.map((sugerencia) => SugerenciasResponseMapper.toResponse(sugerencia));
    }
}
