import { CategoriaPeso, Rol } from '../../../../shared/domain/enums';
import { ForbiddenException } from '@nestjs/common';
import { MedicionesFactory } from '../../../monitoreo/domain/factories/mediciones.factory';
import { type IMedicionesRepository } from '../../../monitoreo/domain/ports/mediciones-repository.port';
import { type IUsuariosRepository } from '../../../usuarios/domain/ports';
import { UsuariosFactory } from '../../../usuarios/domain/factories';
import { Sexo } from '../../../usuarios/domain/enums';
import { BoxeadorFinder } from '../../../usuarios/application/services';
import { type IMedicionesLector, type IConsumosLector, type IEntrenamientosLector } from '../../domain/ports';
import { AccesoEvolucionValidator, PeriodoEvolucionResolver } from '../services';
import { PeriodoInvalidoException } from '../exceptions';

import { ObtenerEvolucionDePesoUseCase } from './obtener-evolucion-de-peso.use-case';

describe('ObtenerEvolucionDePesoUseCase', () => {
  let findByBoxeador: jest.MockedFunction<IMedicionesRepository['findByBoxeador']>;
  let findUsuarioById: jest.MockedFunction<IUsuariosRepository['findById']>;
  let primeraMedicion: jest.Mock;
  let useCase: ObtenerEvolucionDePesoUseCase;

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-11-05T01:00:00Z') }); // 22:00 del 2026-11-04 en Argentina
    primeraMedicion = jest.fn().mockResolvedValue(null);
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
    const periodo = new PeriodoEvolucionResolver(
      { findFechaPrimeraMedicion: primeraMedicion } as unknown as IMedicionesLector,
      { findFechaPrimerConsumo: jest.fn().mockResolvedValue(null) } as unknown as IConsumosLector,
      { findFechaPrimeraRutina: jest.fn().mockResolvedValue(null) } as unknown as IEntrenamientosLector,
      'America/Argentina/Buenos_Aires',
    );
    useCase = new ObtenerEvolucionDePesoUseCase({
      save: jest.fn(),
      findByBoxeador,
      findUltimaPorBoxeadores: jest.fn(),
    }, new AccesoEvolucionValidator(new BoxeadorFinder(usuarios)), periodo);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('devuelve los puntos de evolución en el orden del repositorio y aplica el rango de fechas', async () => {
    const desde = new Date('2026-01-01T00:00:00Z');
    const finDeHasta = new Date('2026-12-31T23:59:59.999Z');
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

    await expect(useCase.execute(7, 7, Rol.BOXEADOR, { desde: '2026-01-01', hasta: '2026-12-31' })).resolves.toEqual([
      { fecha: fechaUno, peso: 72 },
      { fecha: fechaDos, peso: 70 },
    ]);
    expect(findByBoxeador).toHaveBeenCalledWith(7, desde, finDeHasta);
    expect(primeraMedicion).not.toHaveBeenCalled();
  });

  it('devuelve una lista vacía si el boxeador todavía no tiene mediciones', async () => {
    findByBoxeador.mockResolvedValue([]);

    await expect(useCase.execute(7, 7, Rol.BOXEADOR)).resolves.toEqual([]);
    // Sin registros: período "hoy a hoy" según Argentina (aunque en UTC ya sea el 5).
    expect(findByBoxeador).toHaveBeenCalledWith(7, new Date('2026-11-04T00:00:00Z'), new Date('2026-11-04T23:59:59.999Z'));
  });

  it('permite al entrenador vinculado consultar la evolución', async () => {
    findByBoxeador.mockResolvedValue([]);

    await expect(useCase.execute(7, 3, Rol.ENTRENADOR)).resolves.toEqual([]);
    expect(findByBoxeador).toHaveBeenCalled();
  });

  it('sin desde ni hasta: arranca en la medición más antigua y termina hoy (zona argentina)', async () => {
    primeraMedicion.mockResolvedValue(new Date('2026-08-01'));
    findByBoxeador.mockResolvedValue([]);

    await useCase.execute(7, 7, Rol.BOXEADOR, {});

    expect(findByBoxeador).toHaveBeenCalledWith(7, new Date('2026-08-01T00:00:00Z'), new Date('2026-11-04T23:59:59.999Z'));
  });

  it('rechaza un período invertido y no consulta mediciones', async () => {
    await expect(useCase.execute(7, 7, Rol.BOXEADOR, { desde: '2026-12-31', hasta: '2026-01-01' }))
      .rejects.toBeInstanceOf(PeriodoInvalidoException);
    expect(findByBoxeador).not.toHaveBeenCalled();
  });

  it('rechaza a otro boxeador y no consulta mediciones', async () => {
    await expect(useCase.execute(7, 8, Rol.BOXEADOR)).rejects.toBeInstanceOf(ForbiddenException);
    expect(findByBoxeador).not.toHaveBeenCalled();
  });
});
