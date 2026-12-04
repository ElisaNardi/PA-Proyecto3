import { Inject, Injectable } from '@nestjs/common';

import { CategoriaPeso } from '../../../../shared/domain/enums';
import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from '../../domain/ports/mediciones-repository.port';
import { type CreateMedicionFisicaInput } from '../../domain/inputs/create-medicion-fisica.input';
import { MedicionesFactory } from '../../domain/factories/mediciones.factory';
import { MedicionFisica } from '../../domain/entities/medicion-fisica.entity';

type RegistrarMedicionInput = Omit<CreateMedicionFisicaInput, 'boxeadorId' | 'fecha'> & {
  categoriaPeso: CategoriaPeso;
};

@Injectable()
export class RegistrarMedicionFisicaUseCase {
  constructor(
    @Inject(MEDICIONES_REPOSITORY_TOKEN)
    private readonly mediciones: IMedicionesRepository,
    private readonly factory: MedicionesFactory,
  ) {}

  async execute(boxeadorId: number, input: RegistrarMedicionInput): Promise<MedicionFisica> {
    const medicion = this.factory.crear(
      boxeadorId,
      new Date(),
      input.peso,
      input.altura,
      input.porcentajeGrasa ?? null,
      input.envergadura ?? null,
      input.perimetros
        ? {
            brazo: input.perimetros.brazo ?? null,
            pecho: input.perimetros.pecho ?? null,
            cintura: input.perimetros.cintura ?? null,
            cadera: input.perimetros.cadera ?? null,
            muslo: input.perimetros.muslo ?? null,
            pantorrilla: input.perimetros.pantorrilla ?? null,
          }
        : null,
      input.categoriaPeso,
    );

    return this.mediciones.save(medicion);
  }
}
