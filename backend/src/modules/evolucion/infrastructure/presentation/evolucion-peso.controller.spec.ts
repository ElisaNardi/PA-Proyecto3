import { BadRequestException } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { ObtenerEvolucionDePesoUseCase } from '../../application/use-cases/obtener-evolucion-de-peso.use-case';
import { EvolucionPesoController } from './evolucion-peso.controller';

describe('EvolucionPesoController', () => {
  it('pasa el usuario y el período al caso de uso', async () => {
    const execute = jest.fn().mockResolvedValue([]);
    const controller = new EvolucionPesoController({ execute } as unknown as ObtenerEvolucionDePesoUseCase);
    const query = { desde: '2026-01-01', hasta: '2026-12-31' };

    await controller.obtenerEvolucionDePeso(7, { sub: 3, rol: Rol.ENTRENADOR } as never, query);

    expect(execute).toHaveBeenCalledWith(
      7,
      3,
      Rol.ENTRENADOR,
      new Date('2026-01-01'),
      new Date('2026-12-31T23:59:59.999Z')
    );
  });

  it('rechaza un período invertido', async () => {
    const execute = jest.fn();
    const controller = new EvolucionPesoController({ execute } as unknown as ObtenerEvolucionDePesoUseCase);

    await expect(controller.obtenerEvolucionDePeso(
      7,
      { sub: 3, rol: Rol.ENTRENADOR } as never,
      { desde: '2026-12-31', hasta: '2026-01-01' }
    )).rejects.toBeInstanceOf(BadRequestException);
    expect(execute).not.toHaveBeenCalled();
  });
});
