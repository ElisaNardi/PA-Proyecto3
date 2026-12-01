import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from '../../../monitoreo/domain/ports/mediciones-repository.port';
import { BoxeadorFinder } from '../../../usuarios/application/services';

@Injectable()
export class ObtenerEvolucionDePesoUseCase {
  constructor(
    @Inject(MEDICIONES_REPOSITORY_TOKEN)
    private readonly mediciones: IMedicionesRepository,
    private readonly boxeadorFinder: BoxeadorFinder,
  ) {}

  async execute(
    boxeadorId: number,
    usuarioId: number,
    rol: Rol,
    desde?: Date,
    hasta?: Date,
  ) {
    const boxeador = await this.boxeadorFinder.findOrFail(boxeadorId);
    const esElBoxeador = rol === Rol.BOXEADOR && boxeador.getId() === usuarioId;
    const esSuEntrenador = rol === Rol.ENTRENADOR && boxeador.getEntrenadorId() === usuarioId;

    if (!esElBoxeador && !esSuEntrenador) {
      throw new ForbiddenException();
    }

    const mediciones = await this.mediciones.findByBoxeador(boxeadorId, desde, hasta);

    return mediciones.map((medicion) => ({
      fecha: medicion.fecha,
      peso: medicion.peso,
    }));
  }
}
