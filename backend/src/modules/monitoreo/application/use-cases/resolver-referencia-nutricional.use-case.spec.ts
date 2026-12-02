import { ForbiddenException } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { ReferenciasNutricionalesFactory } from '../../domain/factories';
import { ResolverReferenciaNutricionalUseCase } from './resolver-referencia-nutricional.use-case';
import { AccionReferenciaNutricional } from '../dtos';

describe('ResolverReferenciaNutricionalUseCase', () => {
    const referenciaPendiente = () => ReferenciasNutricionalesFactory.reconstruir({
        id: 30,
        objetivoId: 5,
        caloriasDiarias: 1720,
        proteinas: 140,
        carbohidratos: 194,
        grasas: 48,
        fechaInicio: new Date('2026-11-01T00:00:00.000Z'),
        fechaFin: null,
        fechaPesaje: new Date('2026-12-01T00:00:00.000Z'),
        aprobada: false
    });
    const referenciasRepository = {
        findByIdWithBoxeador: jest.fn(),
        findVigentesByBoxeadorId: jest.fn(),
        findPendientesByBoxeadorId: jest.fn(),
        findAprobadasEnPeriodo: jest.fn(),
        save: jest.fn()
    };
    const transaccion = jest.fn();
    const uow = {
        runInTransaction: <T>(work: () => Promise<T>): Promise<T> => {
            transaccion();
            return work();
        }
    };
    const useCase = new ResolverReferenciaNutricionalUseCase(referenciasRepository, uow);

    beforeEach(() => {
        jest.clearAllMocks();
        referenciasRepository.findByIdWithBoxeador.mockResolvedValue({
            referencia: referenciaPendiente(),
            idBoxeador: 12,
            idEntrenador: 4
        });
        referenciasRepository.findVigentesByBoxeadorId.mockResolvedValue([]);
        referenciasRepository.findPendientesByBoxeadorId.mockImplementation(async () => {
            const resultado = await referenciasRepository.findByIdWithBoxeador(30);
            return [resultado.referencia];
        });
        referenciasRepository.save.mockImplementation(async referencia => {
            if (referencia.getId() !== null) return referencia;
            return ReferenciasNutricionalesFactory.reconstruir({
                id: 31,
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

    it('aprueba la sugerencia sin cambiar los valores calculados', async () => {
        const response = await useCase.execute(30, 4, Rol.ENTRENADOR, {
            accion: AccionReferenciaNutricional.APROBAR
        });

        expect(response.aprobada).toBe(true);
        expect(response.caloriasDiarias).toBe(1720);
        expect(transaccion).toHaveBeenCalledTimes(1);
    });

    it('crea una meta aprobada con los valores manuales', async () => {
        const response = await useCase.execute(30, 4, Rol.ENTRENADOR, {
            accion: AccionReferenciaNutricional.AJUSTAR,
            caloriasDiarias: 1900,
            proteinas: 120,
            carbohidratos: 180,
            grasas: 55
        });

        expect(response).toMatchObject({
            idReferenciaNutricional: 31,
            caloriasDiarias: 1900,
            proteinas: 120,
            aprobada: true
        });
    });

    it('rechaza la resolución por un entrenador no vinculado', async () => {
        await expect(useCase.execute(30, 9, Rol.ENTRENADOR, {
            accion: AccionReferenciaNutricional.APROBAR
        })).rejects.toBeInstanceOf(ForbiddenException);
        expect(transaccion).not.toHaveBeenCalled();
    });
});