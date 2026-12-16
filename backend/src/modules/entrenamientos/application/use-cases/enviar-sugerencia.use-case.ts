import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { AutorizacionValidator, BoxeadorFinder } from '../../../usuarios/application/services';

import { SugerenciasFactory } from '../../domain/factories/sugerencias.factory';
import { type ISugerenciasRepository, SUGERENCIAS_REPOSITORY_TOKEN } from '../../domain/ports';

import { EnviarSugerenciaDto } from '../dtos/sugerencia.dto';
import { SugerenciasResponseMapper } from '../mappers/sugerencias-response.mapper';
import type { SugerenciaEnviadaResponse } from '../responses/sugerencia.response';

@Injectable()
export class EnviarSugerenciaUseCase {
    constructor(
        @Inject(SUGERENCIAS_REPOSITORY_TOKEN)
        private readonly sugerencias: ISugerenciasRepository,
        private readonly boxeadores: BoxeadorFinder
    ) {}

    async execute(boxeadorIdRuta: number, boxeadorIdAutenticado: number, dto: EnviarSugerenciaDto): Promise<SugerenciaEnviadaResponse> {
        AutorizacionValidator.validar(boxeadorIdRuta, boxeadorIdAutenticado);

        const boxeador = await this.boxeadores.findOrFail(boxeadorIdRuta);
        const entrenadorId = boxeador.getEntrenadorId();
        if (entrenadorId === null) {
            throw new ForbiddenException('Primero necesitás vincularte con un entrenador.');
        }

        const sugerencia = SugerenciasFactory.crear({ entrenadorId, boxeadorId: boxeadorIdRuta, texto: dto.texto });
        return SugerenciasResponseMapper.toEnviada(await this.sugerencias.save(sugerencia));
    }
}
