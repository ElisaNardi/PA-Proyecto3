import { ForbiddenException } from '@nestjs/common';

import { RegistrosConsumoFactory } from '../../domain/factories';
import { FechaConsumoFuturaException } from '../../domain/exceptions';
import { RegistrarConsumoUseCase } from './registrar-consumo.use-case';

describe('RegistrarConsumoUseCase', () => {
    const dto = {
        fecha: '2026-11-09',
        caloriasConsumidas: 0,
        proteinasConsumidas: 0,
        carbohidratosConsumidos: 0,
        grasasConsumidas: 0
    };
    const registrosRepository = {
        save: jest.fn(),
        findByBoxeadorIdAndFecha: jest.fn(),
        findByBoxeadorIdAndPeriodo: jest.fn()
    };
    const transaccion = jest.fn();
    const uow = {
        runInTransaction: <T>(work: () => Promise<T>): Promise<T> => {
            transaccion();
            return work();
        }
    };
    const useCase = new RegistrarConsumoUseCase(registrosRepository, uow, 'America/Argentina/Buenos_Aires');

    beforeEach(() => {
        jest.useFakeTimers({ now: new Date('2026-11-10T12:00:00Z') });
        jest.clearAllMocks();
        registrosRepository.save.mockImplementation(async (registro) => RegistrosConsumoFactory.reconstruir({
            id: 44,
            boxeadorId: registro.getBoxeadorId(),
            fecha: registro.getFecha(),
            caloriasConsumidas: registro.getCaloriasConsumidas(),
            proteinasConsumidas: registro.getProteinasConsumidas(),
            carbohidratosConsumidos: registro.getCarbohidratosConsumidos(),
            grasasConsumidas: registro.getGrasasConsumidas()
        }));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('registra el consumo en una transacción y devuelve la respuesta del contrato', async () => {
        const response = await useCase.execute(7, 7, dto);

        expect(transaccion).toHaveBeenCalledTimes(1);
        expect(registrosRepository.save).toHaveBeenCalledTimes(1);
        expect(response).toEqual({
            idRegistroConsumo: 44,
            fecha: '2026-11-09',
            caloriasConsumidas: 0
        });
    });

    describe('"hoy" en la zona horaria configurada (22:00 en Argentina = 01:00 UTC del día siguiente)', () => {
        const veintidosArgentina = new Date('2026-12-10T01:00:00Z');

        it('acepta el consumo de hoy según Argentina aunque en UTC ya sea mañana', async () => {
            jest.setSystemTime(veintidosArgentina);

            await expect(useCase.execute(7, 7, { ...dto, fecha: '2026-12-09' })).resolves.toMatchObject({ fecha: '2026-12-09' });
        });

        it('rechaza el consumo de mañana según Argentina aunque en UTC sea hoy', async () => {
            jest.setSystemTime(veintidosArgentina);

            await expect(useCase.execute(7, 7, { ...dto, fecha: '2026-12-10' })).rejects.toBeInstanceOf(FechaConsumoFuturaException);
            expect(registrosRepository.save).not.toHaveBeenCalled();
        });
    });

    it('impide registrar consumo para otro boxeador', async () => {
        await expect(useCase.execute(7, 8, dto)).rejects.toBeInstanceOf(ForbiddenException);

        expect(registrosRepository.save).not.toHaveBeenCalled();
        expect(transaccion).not.toHaveBeenCalled();
    });
});