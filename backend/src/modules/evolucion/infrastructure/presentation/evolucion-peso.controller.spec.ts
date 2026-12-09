import { Rol } from '../../../../shared/domain/enums';
import { ObtenerEvolucionDePesoUseCase } from '../../application/use-cases/obtener-evolucion-de-peso.use-case';
import { EvolucionPesoController } from './evolucion-peso.controller';

describe('EvolucionPesoController', () => {
  it('pasa el usuario y el período (strings YYYY-MM-DD) al caso de uso', async () => {
    const execute = jest.fn().mockResolvedValue([]);
    const controller = new EvolucionPesoController({ execute } as unknown as ObtenerEvolucionDePesoUseCase);
    const query = { desde: '2026-01-01', hasta: '2026-12-31' };

    await controller.obtenerEvolucionDePeso(7, { sub: 3, rol: Rol.ENTRENADOR } as never, query);

    expect(execute).toHaveBeenCalledWith(7, 3, Rol.ENTRENADOR, query);
  });
});
