import { ForbiddenException } from '@nestjs/common';

import { CategoriaPeso } from '../../../../shared/domain/enums';
import { type IUsuariosRepository } from '../../../usuarios/domain/ports';
import { UsuariosFactory } from '../../../usuarios/domain/factories';
import { Sexo } from '../../../usuarios/domain/enums';
import { type IMedicionesRepository } from '../../domain/ports/mediciones-repository.port';
import { MedicionesFactory } from '../../domain/factories/mediciones.factory';
import { MedicionFisicaResponseMapper } from '../mappers';

import { ListarUltimasMedicionesDeEntrenadorUseCase } from './listar-ultimas-mediciones-de-entrenador.use-case';

describe('ListarUltimasMedicionesDeEntrenadorUseCase', () => {
  let findBoxeadoresByEntrenador: jest.MockedFunction<IUsuariosRepository['findBoxeadoresByEntrenador']>;
  let findUltimaPorBoxeadores: jest.MockedFunction<IMedicionesRepository['findUltimaPorBoxeadores']>;
  let useCase: ListarUltimasMedicionesDeEntrenadorUseCase;

  beforeEach(() => {
    findBoxeadoresByEntrenador = jest.fn();
    findUltimaPorBoxeadores = jest.fn();
    useCase = new ListarUltimasMedicionesDeEntrenadorUseCase(
      {
        save: jest.fn(),
        findByEmail: jest.fn(),
        findById: jest.fn(),
        findBoxeadoresByEntrenador,
        vincularEntrenadorSiNoTiene: jest.fn(),
      },
      {
        save: jest.fn(),
        findByBoxeador: jest.fn(),
        findUltimaPorBoxeadores,
      },
    );
  });

  it('lista la última medición de cada boxeador vinculado al entrenador autenticado', async () => {
    const boxeadorUno = UsuariosFactory.reconstruirBoxeador({
      id: 7, nombre: 'Ana', email: 'ana@example.com', passwordHash: 'hash',
      entrenadorId: 3, pesoInicial: null, alturaInicial: null, sexo: Sexo.FEMENINO, categoria: null,
    });
    const boxeadorDos = UsuariosFactory.reconstruirBoxeador({
      id: 8, nombre: 'Luis', email: 'luis@example.com', passwordHash: 'hash',
      entrenadorId: 3, pesoInicial: null, alturaInicial: null, sexo: Sexo.MASCULINO, categoria: null,
    });
    const ultimaMedicion = MedicionesFactory.reconstitute({
      id: 10, boxeadorId: 7, fecha: new Date('2026-11-01'), peso: 70, altura: 175,
      porcentajeGrasa: null, envergadura: null, perimetros: null, categoriaPeso: CategoriaPeso.MEDIANO,
    });
    findBoxeadoresByEntrenador.mockResolvedValue([boxeadorUno, boxeadorDos]);
    findUltimaPorBoxeadores.mockResolvedValue([ultimaMedicion]);

    await expect(useCase.execute(3, 3)).resolves.toEqual([MedicionFisicaResponseMapper.toResponse(ultimaMedicion)]);
    expect(findBoxeadoresByEntrenador).toHaveBeenCalledWith(3);
    expect(findUltimaPorBoxeadores).toHaveBeenCalledWith([7, 8]);
  });

  it('no consulta mediciones si el entrenador no tiene boxeadores', async () => {
    findBoxeadoresByEntrenador.mockResolvedValue([]);
    findUltimaPorBoxeadores.mockResolvedValue([]);

    await expect(useCase.execute(3, 3)).resolves.toEqual([]);
    expect(findUltimaPorBoxeadores).toHaveBeenCalledWith([]);
  });

  it('rechaza la consulta si el entrenador autenticado no coincide con la ruta', async () => {
    await expect(useCase.execute(3, 4)).rejects.toBeInstanceOf(ForbiddenException);

    expect(findBoxeadoresByEntrenador).not.toHaveBeenCalled();
    expect(findUltimaPorBoxeadores).not.toHaveBeenCalled();
  });
});
