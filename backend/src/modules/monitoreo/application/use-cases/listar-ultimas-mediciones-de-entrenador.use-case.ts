import { Inject, Injectable } from '@nestjs/common';

import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from '../../../usuarios/domain/ports';
import { AutorizacionValidator } from '../../../usuarios/application/services';
import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from '../../domain/ports/mediciones-repository.port';
import { MedicionFisicaResponseMapper } from '../mappers';
import { MedicionFisicaResponse } from '../responses';

@Injectable()
export class ListarUltimasMedicionesDeEntrenadorUseCase {
  constructor(
    @Inject(USUARIOS_REPOSITORY_TOKEN)
    private readonly usuarios: IUsuariosRepository,
    @Inject(MEDICIONES_REPOSITORY_TOKEN)
    private readonly mediciones: IMedicionesRepository,
  ) {}

  async execute(entrenadorIdRuta: number, entrenadorIdAutenticado: number): Promise<MedicionFisicaResponse[]> {
    AutorizacionValidator.validar(entrenadorIdRuta, entrenadorIdAutenticado);

    const boxeadores = await this.usuarios.findBoxeadoresByEntrenador(entrenadorIdRuta);
    const boxeadorIds = boxeadores.map((boxeador) => boxeador.getId()).filter((id): id is number => id !== null);

    const ultimas = await this.mediciones.findUltimaPorBoxeadores(boxeadorIds);
    return ultimas.map((medicion) => MedicionFisicaResponseMapper.toResponse(medicion));
  }
}
