import { ForbiddenException } from '@nestjs/common';

import { FechaPesajeInvalidaException } from '../../domain/exceptions';

import { ReferenciaNutricional } from '../../domain/entities';
import { ReferenciasNutricionalesFactory } from '../../domain/factories';
import { CalcularReferenciaNutricionalUseCase } from './calcular-referencia-nutricional.use-case';
import { MedicionFisicaNoEncontradaException, ObjetivoNoEncontradoException } from '../exceptions';

describe('CalcularReferenciaNutricionalUseCase', () => {
    const fechaPesaje = '2026-12-01';
    const dto = { objetivoId: 6, fechaPesaje };
    const objetivoQuery = { findByIdForBoxeador: jest.fn() };
    const medicionesQuery = { findUltimoPeso: jest.fn() };
    const referenciasRepository = {
        findVigentesByBoxeadorId: jest.fn(),
        findPendientesByBoxeadorId: jest.fn(),
        bloquearBoxeador: jest.fn(),
        findAprobadasEnPeriodo: jest.fn(),
        aprobarSiPendiente: jest.fn(),
        cerrarSiPendiente: jest.fn(),
        findByIdWithBoxeador: jest.fn(),
        save: jest.fn()
    };
    const transaccion = jest.fn();
    const uow = {
        runInTransaction: <T>(work: () => Promise<T>): Promise<T> => {
            transaccion();
            return work();
        }
    };
    const useCase = new CalcularReferenciaNutricionalUseCase(
        objetivoQuery,
        medicionesQuery,
        referenciasRepository,
        uow,
        'America/Argentina/Buenos_Aires'
    );

    beforeEach(() => {
        jest.useFakeTimers({ now: new Date('2026-11-01T12:00:00Z') });
        jest.clearAllMocks();
        objetivoQuery.findByIdForBoxeador.mockResolvedValue({ pesoObjetivo: 65 });
        medicionesQuery.findUltimoPeso.mockResolvedValue(70);
        referenciasRepository.findVigentesByBoxeadorId.mockResolvedValue([]);
        referenciasRepository.findPendientesByBoxeadorId.mockResolvedValue([]);
        referenciasRepository.save.mockImplementation(async (referencia: ReferenciaNutricional) => {
            if (referencia.getId() !== null) return referencia;
            return ReferenciasNutricionalesFactory.reconstruir({
                id: 21,
                objetivoId: referencia.getObjetivoId(),
                caloriasDiarias: referencia.getCaloriasDiarias(),
                proteinas: referencia.getProteinas(),
                carbohidratos: referencia.getCarbohidratos(),
                grasas: referencia.getGrasas(),
                fechaInicio: referencia.getFechaInicio(),
                fechaFin: referencia.getFechaFin(),
                fechaPesaje: referencia.getFechaPesaje(),
                aprobada: referencia.estaAprobada()
            });
        });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('crea y devuelve la referencia calculada para el boxeador autenticado', async () => {
        const response = await useCase.execute(8, 8, dto);

        expect(objetivoQuery.findByIdForBoxeador).toHaveBeenCalledWith(6, 8);
        expect(medicionesQuery.findUltimoPeso).toHaveBeenCalledWith(8);
        expect(transaccion).toHaveBeenCalledTimes(1);
        expect(response).toMatchObject({
            idReferenciaNutricional: 21,
            caloriasDiarias: 1720,
            caloriasSemanales: 12040,
            proteinas: 140,
            fechaPesaje,
            aprobada: false
        });
    });

    it('mantiene la meta aprobada vigente mientras cierra una sugerencia anterior', async () => {
        const sugerenciaAnterior = ReferenciasNutricionalesFactory.calcular({
            objetivoId: 5,
            pesoActual: 70,
            pesoObjetivo: 70,
            fechaInicio: new Date('2026-11-01T00:00:00.000Z'),
            fechaPesaje: new Date('2026-11-20T00:00:00.000Z')
        });
        referenciasRepository.findPendientesByBoxeadorId.mockResolvedValue([sugerenciaAnterior]);

        await useCase.execute(8, 8, dto);

        expect(sugerenciaAnterior.getFechaFin()).toBeInstanceOf(Date);
        expect(referenciasRepository.save).toHaveBeenCalledTimes(2);
    });

    describe('"hoy" en la zona horaria configurada (22:00 en Argentina = 01:00 UTC del día siguiente)', () => {
        const veintidosArgentina = new Date('2026-12-10T01:00:00Z');

        it('acepta un pesaje de mañana según Argentina aunque en UTC ya sea hoy', async () => {
            jest.setSystemTime(veintidosArgentina);

            await expect(useCase.execute(8, 8, { ...dto, fechaPesaje: '2026-12-10' })).resolves.toMatchObject({ fechaPesaje: '2026-12-10' });
        });

        it('rechaza un pesaje de hoy según Argentina', async () => {
            jest.setSystemTime(veintidosArgentina);

            await expect(useCase.execute(8, 8, { ...dto, fechaPesaje: '2026-12-09' })).rejects.toBeInstanceOf(FechaPesajeInvalidaException);
            expect(transaccion).not.toHaveBeenCalled();
        });
    });

    describe('cálculos simultáneos del mismo boxeador', () => {
        it('bloquea la fila del boxeador antes de cerrar pendientes y de guardar', async () => {
            const orden: string[] = [];
            const pendiente = ReferenciasNutricionalesFactory.calcular({
                objetivoId: 5, pesoActual: 70, pesoObjetivo: 70,
                fechaInicio: new Date('2026-11-01T00:00:00.000Z'), fechaPesaje: new Date('2026-11-20T00:00:00.000Z')
            });
            referenciasRepository.bloquearBoxeador.mockImplementation(async () => { orden.push('bloquear'); });
            referenciasRepository.findPendientesByBoxeadorId.mockImplementation(async () => { orden.push('pendientes'); return [pendiente]; });
            const guardar = referenciasRepository.save.getMockImplementation()!;
            referenciasRepository.save.mockImplementation(async (r: ReferenciaNutricional) => { orden.push('guardar'); return guardar(r); });

            await useCase.execute(8, 8, dto);

            expect(referenciasRepository.bloquearBoxeador).toHaveBeenCalledWith(8);
            expect(orden).toEqual(['bloquear', 'pendientes', 'guardar', 'guardar']);
        });

        it('el bloqueo se pide dentro de la transacción', async () => {
            let enTransaccion = false;
            const useCaseTx = new CalcularReferenciaNutricionalUseCase(
                objetivoQuery, medicionesQuery, referenciasRepository,
                { runInTransaction: async <T>(work: () => Promise<T>) => { enTransaccion = true; try { return await work(); } finally { enTransaccion = false; } } },
                'America/Argentina/Buenos_Aires'
            );
            let bloqueadoEnTransaccion: boolean | undefined;
            referenciasRepository.bloquearBoxeador.mockImplementation(async () => { bloqueadoEnTransaccion = enTransaccion; });

            await useCaseTx.execute(8, 8, dto);

            expect(bloqueadoEnTransaccion).toBe(true);
        });

        it('si el bloqueo falla no se cierra ni se guarda nada', async () => {
            referenciasRepository.bloquearBoxeador.mockRejectedValue(new Error('deadlock'));

            await expect(useCase.execute(8, 8, dto)).rejects.toThrow('deadlock');

            expect(referenciasRepository.findPendientesByBoxeadorId).not.toHaveBeenCalled();
            expect(referenciasRepository.save).not.toHaveBeenCalled();
        });
    });

    it('rechaza un objetivo inexistente o perteneciente a otro boxeador', async () => {
        objetivoQuery.findByIdForBoxeador.mockResolvedValue(null);

        await expect(useCase.execute(8, 8, dto)).rejects.toBeInstanceOf(ObjetivoNoEncontradoException);
        expect(medicionesQuery.findUltimoPeso).not.toHaveBeenCalled();
    });

    it('requiere una medición física previa', async () => {
        medicionesQuery.findUltimoPeso.mockResolvedValue(null);

        await expect(useCase.execute(8, 8, dto)).rejects.toBeInstanceOf(MedicionFisicaNoEncontradaException);
    });

    it('impide solicitar una referencia para otro boxeador', async () => {
        await expect(useCase.execute(8, 9, dto)).rejects.toBeInstanceOf(ForbiddenException);
        expect(objetivoQuery.findByIdForBoxeador).not.toHaveBeenCalled();
    });
});