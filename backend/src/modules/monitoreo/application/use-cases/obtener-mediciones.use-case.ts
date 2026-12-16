import { Inject, Injectable } from '@nestjs/common';

import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from '../../domain/ports/mediciones-repository.port';
import { MedicionFisicaResponseMapper } from '../mappers';
import { MedicionFisicaResponse } from '../responses';

@Injectable()
export class ObtenerMedicionesUseCase {
  constructor(
    @Inject(MEDICIONES_REPOSITORY_TOKEN)
    private readonly mediciones: IMedicionesRepository,
  ) {}

  async execute(boxeadorId: number): Promise<MedicionFisicaResponse[]> {
    const historial = await this.mediciones.findByBoxeador(boxeadorId);
    return historial.map((medicion) => MedicionFisicaResponseMapper.toResponse(medicion));
  }
}
