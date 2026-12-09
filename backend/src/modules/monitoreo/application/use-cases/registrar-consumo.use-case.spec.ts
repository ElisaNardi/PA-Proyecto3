import { ForbiddenException } from '@nestjs/common';

import { RegistrosConsumoFactory } from '../../domain/factories';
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
    const useCase = new RegistrarConsumoUseCase(registrosRepository, uow);

    beforeEach(() => {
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

    it('impide registrar consumo para otro boxeador', async () => {
        await expect(useCase.execute(7, 8, dto)).rejects.toBeInstanceOf(ForbiddenException);

        expect(registrosRepository.save).not.toHaveBeenCalled();
        expect(transaccion).not.toHaveBeenCalled();
    });
});