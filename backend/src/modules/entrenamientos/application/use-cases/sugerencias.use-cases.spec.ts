import { ForbiddenException } from '@nestjs/common';

import { BoxeadorFinder } from '../../../usuarios/application/services';

import { Sugerencia } from '../../domain/entities';
import { EstadoSugerencia } from '../../domain/enums';
import { SugerenciaYaResueltaException } from '../../domain/exceptions';
import { SugerenciasFactory } from '../../domain/factories/sugerencias.factory';
import type { ISugerenciasRepository } from '../../domain/ports';

import { SugerenciaNoEncontradaException } from '../exceptions/sugerencia-no-encontrada.exception';

import { ConsultarSugerenciasEnviadasUseCase } from './consultar-sugerencias-enviadas.use-case';
import { ConsultarSugerenciasRecibidasUseCase } from './consultar-sugerencias-recibidas.use-case';
import { EnviarSugerenciaUseCase } from './enviar-sugerencia.use-case';
import { ResolverSugerenciaUseCase } from './resolver-sugerencia.use-case';

const ID_BOXEADOR = 7;
const ID_ENTRENADOR = 3;
const ENVIO = new Date('2026-12-01T10:00:00Z');

const guardada = (estado = EstadoSugerencia.PENDIENTE): Sugerencia => SugerenciasFactory.reconstruir({
    id: 5, entrenadorId: ID_ENTRENADOR, boxeadorId: ID_BOXEADOR, texto: 'Más sombra', estado, fechaEnvio: ENVIO, fechaResolucion: null
});

describe('Casos de uso de sugerencias', () => {
    const save: jest.MockedFunction<ISugerenciasRepository['save']> = jest.fn();
    const findById: jest.MockedFunction<ISugerenciasRepository['findById']> = jest.fn();
    const findByFiltro: jest.MockedFunction<ISugerenciasRepository['findByFiltro']> = jest.fn();
    const resolverSiPendiente: jest.MockedFunction<ISugerenciasRepository['resolverSiPendiente']> = jest.fn();
    const repo: ISugerenciasRepository = { save, findById, findByFiltro, resolverSiPendiente };

    beforeEach(() => {
        jest.resetAllMocks();
    });

    describe('EnviarSugerenciaUseCase', () => {
        const findOrFail = jest.fn();
        const ejecutar = (ruta = ID_BOXEADOR, autenticado = ID_BOXEADOR) =>
            new EnviarSugerenciaUseCase(repo, { findOrFail } as unknown as BoxeadorFinder).execute(ruta, autenticado, { texto: 'Más sombra' });

        beforeEach(() => {
            findOrFail.mockReset().mockResolvedValue({ getEntrenadorId: () => ID_ENTRENADOR });
            save.mockResolvedValue(guardada());
        });

        it('la guarda pendiente para el entrenador vinculado', async () => {
            await expect(ejecutar()).resolves.toEqual({ idSugerencia: 5, texto: 'Más sombra', estado: EstadoSugerencia.PENDIENTE });

            const enviada = save.mock.calls[0]![0];
            expect(enviada.getEntrenadorId()).toBe(ID_ENTRENADOR);
            expect(enviada.getBoxeadorId()).toBe(ID_BOXEADOR);
            expect(enviada.estaPendiente()).toBe(true);
        });

        it('rechaza a un boxeador sin entrenador, sin guardar', async () => {
            findOrFail.mockResolvedValue({ getEntrenadorId: () => null });

            await expect(ejecutar()).rejects.toThrow('Primero necesitás vincularte con un entrenador.');
            expect(save).not.toHaveBeenCalled();
        });

        it('rechaza enviar en nombre de otro boxeador', async () => {
            await expect(ejecutar(ID_BOXEADOR, 8)).rejects.toThrow(ForbiddenException);
            expect(findOrFail).not.toHaveBeenCalled();
        });
    });

    describe('Consultas', () => {
        const esperada = {
            idSugerencia: 5, boxeadorId: ID_BOXEADOR, nombreBoxeador: 'Juan', texto: 'Más sombra',
            estado: EstadoSugerencia.PENDIENTE, fechaEnvio: ENVIO, fechaResolucion: null
        };

        beforeEach(() => {
            findByFiltro.mockResolvedValue([{ sugerencia: guardada(), nombreBoxeador: 'Juan' }]);
        });

        it('el boxeador ve las que envió', async () => {
            await expect(new ConsultarSugerenciasEnviadasUseCase(repo).execute(ID_BOXEADOR, ID_BOXEADOR)).resolves.toEqual([esperada]);
            expect(findByFiltro).toHaveBeenCalledWith({ boxeadorId: ID_BOXEADOR });
        });

        it('el entrenador ve las que recibió, con o sin filtro de estado', async () => {
            const useCase = new ConsultarSugerenciasRecibidasUseCase(repo);

            await expect(useCase.execute(ID_ENTRENADOR, ID_ENTRENADOR, {})).resolves.toEqual([esperada]);
            expect(findByFiltro).toHaveBeenLastCalledWith({ entrenadorId: ID_ENTRENADOR });

            await useCase.execute(ID_ENTRENADOR, ID_ENTRENADOR, { estado: EstadoSugerencia.PENDIENTE });
            expect(findByFiltro).toHaveBeenLastCalledWith({ entrenadorId: ID_ENTRENADOR, estado: EstadoSugerencia.PENDIENTE });
        });

        it('nadie ve las de otro usuario', async () => {
            await expect(new ConsultarSugerenciasEnviadasUseCase(repo).execute(ID_BOXEADOR, 8)).rejects.toThrow(ForbiddenException);
            await expect(new ConsultarSugerenciasRecibidasUseCase(repo).execute(ID_ENTRENADOR, 4, {})).rejects.toThrow(ForbiddenException);
            expect(findByFiltro).not.toHaveBeenCalled();
        });
    });

    describe('ResolverSugerenciaUseCase', () => {
        const ejecutar = (entrenadorId = ID_ENTRENADOR) =>
            new ResolverSugerenciaUseCase(repo).execute(5, entrenadorId, { estado: EstadoSugerencia.TOMADA_EN_CUENTA });

        beforeEach(() => {
            findById.mockResolvedValue(guardada());
            resolverSiPendiente.mockResolvedValue(true);
        });

        it('la resuelve y devuelve el nuevo estado', async () => {
            await expect(ejecutar()).resolves.toEqual({ idSugerencia: 5, estado: EstadoSugerencia.TOMADA_EN_CUENTA });
        });

        it('lanza 404 si no existe', async () => {
            findById.mockResolvedValue(null);
            await expect(ejecutar()).rejects.toThrow(SugerenciaNoEncontradaException);
        });

        it('rechaza a un entrenador que no es el destinatario', async () => {
            await expect(ejecutar(4)).rejects.toThrow(ForbiddenException);
            expect(resolverSiPendiente).not.toHaveBeenCalled();
        });

        it('lanza 409 si ya estaba resuelta, sin escribir', async () => {
            findById.mockResolvedValue(guardada(EstadoSugerencia.NO_TOMADA_EN_CUENTA));
            await expect(ejecutar()).rejects.toThrow(SugerenciaYaResueltaException);
            expect(resolverSiPendiente).not.toHaveBeenCalled();
        });

        it('lanza 409 si otro pedido la resolvió en el medio', async () => {
            resolverSiPendiente.mockResolvedValue(false);
            await expect(ejecutar()).rejects.toThrow(SugerenciaYaResueltaException);
        });
    });
});
