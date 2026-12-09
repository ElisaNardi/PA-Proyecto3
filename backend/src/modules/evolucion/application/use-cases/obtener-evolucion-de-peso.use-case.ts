import { Inject, Injectable } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from '../../../monitoreo/domain/ports/mediciones-repository.port';

import { ObtenerEvolucionQueryDto } from '../dtos';
import { AccesoEvolucionValidator, PeriodoEvolucionResolver } from '../services';

@Injectable()
export class ObtenerEvolucionDePesoUseCase {
  constructor(
    @Inject(MEDICIONES_REPOSITORY_TOKEN)
    private readonly mediciones: IMedicionesRepository,
    private readonly acceso: AccesoEvolucionValidator,
    private readonly periodo: PeriodoEvolucionResolver,
  ) {}

  async execute(
    boxeadorId: number,
    usuarioId: number,
    rol: Rol,
    query: ObtenerEvolucionQueryDto = {},
  ) {
    await this.acceso.validar(boxeadorId, usuarioId, rol);

    const { desde, hasta } = await this.periodo.resolver(boxeadorId, query);
    // "hasta" incluye el día completo.
    const finDeHasta = new Date(hasta.getTime() + 24 * 60 * 60 * 1000 - 1);

    const mediciones = await this.mediciones.findByBoxeador(boxeadorId, desde, finDeHasta);

    return mediciones.map((medicion) => ({
      fecha: medicion.fecha,
      peso: medicion.peso,
    }));
  }
}
