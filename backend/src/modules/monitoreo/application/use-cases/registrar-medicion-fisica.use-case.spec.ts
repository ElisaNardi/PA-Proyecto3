import { CategoriaPeso } from '../../../../shared/domain/enums';
import { type IMedicionesRepository } from '../../domain/ports/mediciones-repository.port';
import { MedicionesFactory } from '../../domain/factories/mediciones.factory';

import { RegistrarMedicionFisicaUseCase } from './registrar-medicion-fisica.use-case';

describe('RegistrarMedicionFisicaUseCase', () => {
  let save: jest.MockedFunction<IMedicionesRepository['save']>;
  let useCase: RegistrarMedicionFisicaUseCase;

  beforeEach(() => {
    save = jest.fn(async (medicion) => medicion);
    useCase = new RegistrarMedicionFisicaUseCase({
      save,
      findByBoxeador: jest.fn(),
      findUltimaPorBoxeadores: jest.fn(),
    }, new MedicionesFactory());
  });

  it('crea y persiste la medición del boxeador autenticado', async () => {
    const antesDeEjecutar = Date.now();

    const guardada = await useCase.execute(7, {
      peso: 70,
      altura: 175,
      porcentajeGrasa: 15,
      envergadura: 180,
      categoriaPeso: CategoriaPeso.MEDIANO,
      perimetros: { brazo: 32, pecho: 100 },
    });

    expect(save).toHaveBeenCalledTimes(1);
    const medicion = save.mock.calls[0][0];
    expect(medicion.boxeadorId).toBe(7);
    expect(medicion.peso).toBe(70);
    expect(medicion.altura).toBe(175);
    expect(medicion.porcentajeGrasa).toBe(15);
    expect(medicion.envergadura).toBe(180);
    expect(medicion.perimetros?.getBrazo()).toBe(32);
    expect(medicion.perimetros?.getCintura()).toBeNull();
    expect(medicion.categoriaPeso).toBe(CategoriaPeso.MEDIANO);
    expect(medicion.fecha.getTime()).toBeGreaterThanOrEqual(antesDeEjecutar);
    expect(guardada).toBe(medicion);
  });

  it('propaga errores de validación del dominio sin guardar la medición', async () => {
    await expect(useCase.execute(7, {
      peso: -1,
      altura: 175,
      categoriaPeso: CategoriaPeso.MEDIANO,
    })).rejects.toThrow();

    expect(save).not.toHaveBeenCalled();
  });
});
