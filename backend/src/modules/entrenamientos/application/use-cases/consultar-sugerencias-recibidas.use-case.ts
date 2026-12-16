import { Inject, Injectable } from '@nestjs/common';

import { AutorizacionValidator } from '../../../usuarios/application/services';

import { type ISugerenciasRepository, SUGERENCIAS_REPOSITORY_TOKEN } from '../../domain/ports';

import { ConsultarSugerenciasDto } from '../dtos/sugerencia.dto';
import { SugerenciasResponseMapper } from '../mappers/sugerencias-response.mapper';
import type { SugerenciaResponse } from '../responses/sugerencia.response';

@Injectable()
export class ConsultarSugerenciasRecibidasUseCase {
    constructor(
        @Inject(SUGERENCIAS_REPOSITORY_TOKEN)
        private readonly sugerencias: ISugerenciasRepository
    ) {}

    async execute(entrenadorIdRuta: number, entrenadorIdAutenticado: number, query: ConsultarSugerenciasDto): Promise<SugerenciaResponse[]> {
        AutorizacionValidator.validar(entrenadorIdRuta, entrenadorIdAutenticado);

        const sugerencias = await this.sugerencias.findByFiltro({
            entrenadorId: entrenadorIdRuta,
            ...(query.estado && { estado: query.estado })
        });
        return sugerencias.map((sugerencia) => SugerenciasResponseMapper.toResponse(sugerencia));
    }
}
