import { CategoriaPeso } from '../../../../shared/domain/enums';
import { MedicionesFactory } from '../../domain/factories/mediciones.factory';

import { ObtenerMedicionesUseCase } from './obtener-mediciones.use-case';

describe('ObtenerMedicionesUseCase', () => {
  it('devuelve el historial del boxeador con la forma del contrato', async () => {
    const fecha = new Date('2026-11-01');
    const findByBoxeador = jest.fn().mockResolvedValue([
      MedicionesFactory.reconstitute({
        id: 10, boxeadorId: 7, fecha, peso: 70, altura: 175,
        porcentajeGrasa: null, envergadura: 180, perimetros: null, categoriaPeso: CategoriaPeso.MEDIANO,
      }),
    ]);
    const useCase = new ObtenerMedicionesUseCase({ findByBoxeador, save: jest.fn(), findUltimaPorBoxeadores: jest.fn() });

    await expect(useCase.execute(7)).resolves.toEqual([{
      id: 10, boxeadorId: 7, fecha, peso: 70, altura: 175, porcentajeGrasa: null, envergadura: 180,
      perimetros: { brazo: null, pecho: null, cintura: null, cadera: null, muslo: null, pantorrilla: null },
      categoriaPeso: CategoriaPeso.MEDIANO,
    }]);
    expect(findByBoxeador).toHaveBeenCalledWith(7);
  });
});
