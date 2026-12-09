import { Rol } from '../../../../shared/domain/enums';
import { EvolucionFacade } from '../../application/facades';
import { EvolucionController } from './evolucion.controller';

describe('EvolucionController', () => {
  it('delega en la fachada con el usuario autenticado y el período', async () => {
    const respuesta = { periodo: { desde: '2026-09-01', hasta: '2026-10-26' } } as never;
    const obtenerEvolucion = jest.fn().mockResolvedValue(respuesta);
    const controller = new EvolucionController({ obtenerEvolucion } as unknown as EvolucionFacade);
    const query = { desde: '2026-09-01', hasta: '2026-10-26' };

    const resultado = await controller.obtenerEvolucion(7, { sub: 3, rol: Rol.ENTRENADOR } as never, query);

    expect(obtenerEvolucion).toHaveBeenCalledWith(7, 3, Rol.ENTRENADOR, query);
    expect(resultado).toBe(respuesta);
  });
});
