import { Inject, Injectable } from '@nestjs/common';

import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from '../../domain/ports/mediciones-repository.port';
import { type CreateMedicionFisicaInput } from '../../domain/inputs/create-medicion-fisica.input';
import { MedicionesFactory } from '../../domain/factories/mediciones.factory';
import { MedicionFisica } from '../../domain/entities/medicion-fisica.entity';

// La categoría de peso nunca viene del cliente: la calcula el dominio a partir del peso.
type RegistrarMedicionInput = Omit<CreateMedicionFisicaInput, 'boxeadorId' | 'fecha'>;

@Injectable()
export class RegistrarMedicionFisicaUseCase {
  constructor(
    @Inject(MEDICIONES_REPOSITORY_TOKEN)
    private readonly mediciones: IMedicionesRepository,
  ) {}

  async execute(boxeadorId: number, input: RegistrarMedicionInput): Promise<MedicionFisica> {
    const medicion = MedicionesFactory.create({
      boxeadorId,
      fecha: new Date(),
      peso: input.peso,
      altura: input.altura,
      porcentajeGrasa: input.porcentajeGrasa ?? null,
      envergadura: input.envergadura ?? null,
      perimetros: input.perimetros ?? null,
    });

    return this.mediciones.save(medicion);
  }
}
