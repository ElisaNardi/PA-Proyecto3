import { CategoriaPeso, Rol } from '../../../../shared/domain/enums';
import { ForbiddenException } from '@nestjs/common';
import { MedicionesFactory } from '../../../monitoreo/domain/factories/mediciones.factory';
import { type IMedicionesRepository } from '../../../monitoreo/domain/ports/mediciones-repository.port';
import { type IUsuariosRepository } from '../../../usuarios/domain/ports';
import { UsuariosFactory } from '../../../usuarios/domain/factories';
import { Sexo } from '../../../usuarios/domain/enums';
import { BoxeadorFinder } from '../../../usuarios/application/services';

import { ObtenerEvolucionDePesoUseCase } from './obtener-evolucion-de-peso.use-case';

describe('ObtenerEvolucionDePesoUseCase', () => {
  let findByBoxeador: jest.MockedFunction<IMedicionesRepository['findByBoxeador']>;
  let findUsuarioById: jest.MockedFunction<IUsuariosRepository['findById']>;
  let useCase: ObtenerEvolucionDePesoUseCase;

  beforeEach(() => {
    findByBoxeador = jest.fn();
    findUsuarioById = jest.fn().mockResolvedValue(UsuariosFactory.reconstruirBoxeador({
      id: 7, nombre: 'Ana', email: 'ana@example.com', passwordHash: 'hash',
      entrenadorId: 3, pesoInicial: null, alturaInicial: null, sexo: Sexo.FEMENINO, categoria: null,
    }));
    const usuarios: IUsuariosRepository = {
      save: jest.fn(),
      findByEmail: jest.fn(),
      findById: findUsuarioById,
      findBoxeadoresByEntrenador: jest.fn(),
      vincularEntrenadorSiNoTiene: jest.fn()
    };
    useCase = new ObtenerEvolucionDePesoUseCase({
      save: jest.fn(),
      findByBoxeador,
      findUltimaPorBoxeadores: jest.fn(),
    }, new BoxeadorFinder(usuarios));
  });

  it('devuelve los puntos de evolución en el orden del repositorio y aplica el rango de fechas', async () => {
    const desde = new Date('2026-01-01T00:00:00Z');
    const hasta = new Date('2026-12-31T00:00:00Z');
    const fechaUno = new Date('2026-02-01T00:00:00Z');
    const fechaDos = new Date('2026-08-01T00:00:00Z');
    findByBoxeador.mockResolvedValue([
      MedicionesFactory.reconstitute({
        id: 1, boxeadorId: 7, fecha: fechaUno, peso: 72, altura: 175,
        porcentajeGrasa: null, envergadura: null, perimetros: null, categoriaPeso: CategoriaPeso.MEDIANO,
      }),
      MedicionesFactory.reconstitute({
        id: 2, boxeadorId: 7, fecha: fechaDos, peso: 70, altura: 175,
        porcentajeGrasa: null, envergadura: null, perimetros: null, categoriaPeso: CategoriaPeso.MEDIANO,
      }),
    ]);

    await expect(useCase.execute(7, 7, Rol.BOXEADOR, desde, hasta)).resolves.toEqual([
      { fecha: fechaUno, peso: 72 },
      { fecha: fechaDos, peso: 70 },
    ]);
    expect(findByBoxeador).toHaveBeenCalledWith(7, desde, hasta);
  });

  it('devuelve una lista vacía si el boxeador todavía no tiene mediciones', async () => {
    findByBoxeador.mockResolvedValue([]);

    await expect(useCase.execute(7, 7, Rol.BOXEADOR)).resolves.toEqual([]);
    expect(findByBoxeador).toHaveBeenCalledWith(7, undefined, undefined);
  });

  it('permite al entrenador vinculado consultar la evolución', async () => {
    findByBoxeador.mockResolvedValue([]);

    await expect(useCase.execute(7, 3, Rol.ENTRENADOR)).resolves.toEqual([]);
    expect(findByBoxeador).toHaveBeenCalledWith(7, undefined, undefined);
  });

  it('rechaza a otro boxeador y no consulta mediciones', async () => {
    await expect(useCase.execute(7, 8, Rol.BOXEADOR)).rejects.toBeInstanceOf(ForbiddenException);
    expect(findByBoxeador).not.toHaveBeenCalled();
  });
});
