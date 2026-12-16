import { Rol } from '../../../../shared/domain/enums';
import { EvolucionFacade } from '../../application/facades';
import { EvolucionPesoController } from './evolucion-peso.controller';

describe('EvolucionPesoController', () => {
  it('pasa el usuario y el período (strings YYYY-MM-DD) a la fachada', async () => {
    const obtenerEvolucionDePeso = jest.fn().mockResolvedValue([]);
    const controller = new EvolucionPesoController({ obtenerEvolucionDePeso } as unknown as EvolucionFacade);
    const query = { desde: '2026-01-01', hasta: '2026-12-31' };

    await controller.obtenerEvolucionDePeso(7, { sub: 3, rol: Rol.ENTRENADOR } as never, query);

    expect(obtenerEvolucionDePeso).toHaveBeenCalledWith(7, 3, Rol.ENTRENADOR, query);
  });
});
