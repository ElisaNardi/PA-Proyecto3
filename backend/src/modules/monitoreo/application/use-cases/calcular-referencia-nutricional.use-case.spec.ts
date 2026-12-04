import { ForbiddenException } from '@nestjs/common';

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
        findAprobadasEnPeriodo: jest.fn(),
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
        uow
    );

    beforeEach(() => {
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