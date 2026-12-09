import { BadRequestException, ForbiddenException } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { ReferenciasNutricionalesFactory } from '../../domain/factories';
import { ResolverReferenciaNutricionalUseCase } from './resolver-referencia-nutricional.use-case';
import { AccionReferenciaNutricional } from '../dtos';
import { ReferenciaNutricionalYaResueltaException } from '../exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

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
        bloquearBoxeador: jest.fn(),
        aprobarSiPendiente: jest.fn(),
        cerrarSiPendiente: jest.fn(),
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
        referenciasRepository.aprobarSiPendiente.mockResolvedValue(true);
        referenciasRepository.cerrarSiPendiente.mockResolvedValue(true);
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
        expect(referenciasRepository.aprobarSiPendiente).toHaveBeenCalledWith(30);
        expect(referenciasRepository.cerrarSiPendiente).not.toHaveBeenCalled();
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

    describe('resolución concurrente (UPDATE condicional)', () => {
        const ajustar = {
            accion: AccionReferenciaNutricional.AJUSTAR,
            caloriasDiarias: 1900,
            proteinas: 120,
            carbohidratos: 180,
            grasas: 55
        };

        it('APROBAR con affected 0 → 409 "ya resuelta" y no toca nada más', async () => {
            referenciasRepository.aprobarSiPendiente.mockResolvedValue(false);

            const ejecucion = useCase.execute(30, 4, Rol.ENTRENADOR, { accion: AccionReferenciaNutricional.APROBAR });

            await expect(ejecucion).rejects.toBeInstanceOf(ReferenciaNutricionalYaResueltaException);
            await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.CONFLICT });
            expect(referenciasRepository.save).not.toHaveBeenCalled();
            expect(referenciasRepository.findVigentesByBoxeadorId).not.toHaveBeenCalled();
        });

        it('AJUSTAR con affected 0 → 409 y NO se crea la referencia nueva', async () => {
            referenciasRepository.cerrarSiPendiente.mockResolvedValue(false);

            await expect(useCase.execute(30, 4, Rol.ENTRENADOR, ajustar))
                .rejects.toBeInstanceOf(ReferenciaNutricionalYaResueltaException);

            expect(referenciasRepository.save).not.toHaveBeenCalled();
        });

        it('AJUSTAR con affected 1 cierra la original y crea la nueva aprobada', async () => {
            const response = await useCase.execute(30, 4, Rol.ENTRENADOR, ajustar);

            expect(referenciasRepository.cerrarSiPendiente).toHaveBeenCalledWith(30, expect.any(Date));
            expect(referenciasRepository.aprobarSiPendiente).not.toHaveBeenCalled();
            expect(referenciasRepository.save).toHaveBeenCalledTimes(1);
            expect(response).toMatchObject({ idReferenciaNutricional: 31, aprobada: true });
        });

        it('el reclamo condicional es lo primero que ocurre dentro de la transacción', async () => {
            const orden: string[] = [];
            referenciasRepository.aprobarSiPendiente.mockImplementation(async () => { orden.push('reclamar'); return true; });
            referenciasRepository.findVigentesByBoxeadorId.mockImplementation(async () => { orden.push('vigentes'); return []; });

            await useCase.execute(30, 4, Rol.ENTRENADOR, { accion: AccionReferenciaNutricional.APROBAR });

            expect(orden).toEqual(['reclamar', 'vigentes']);
        });

        it('al aprobar, cierra otras vigentes y pendientes pero nunca la propia', async () => {
            const otraVigente = ReferenciasNutricionalesFactory.reconstruir({
                id: 20, objetivoId: 5, caloriasDiarias: 1, proteinas: 1, carbohidratos: 1, grasas: 1,
                fechaInicio: new Date('2026-10-01T00:00:00.000Z'), fechaFin: null,
                fechaPesaje: new Date('2026-10-20T00:00:00.000Z'), aprobada: true
            });
            referenciasRepository.findVigentesByBoxeadorId.mockResolvedValue([otraVigente, referenciaPendiente()]);

            const response = await useCase.execute(30, 4, Rol.ENTRENADOR, { accion: AccionReferenciaNutricional.APROBAR });

            expect(otraVigente.getFechaFin()).not.toBeNull();
            expect(referenciasRepository.save).toHaveBeenCalledTimes(1);
            expect(referenciasRepository.save).toHaveBeenCalledWith(otraVigente);
            expect(response.aprobada).toBe(true);
        });

        it('AJUSTAR sin todos los valores → 400 antes de abrir la transacción', async () => {
            await expect(useCase.execute(30, 4, Rol.ENTRENADOR, { accion: AccionReferenciaNutricional.AJUSTAR, grasas: 1 }))
                .rejects.toBeInstanceOf(BadRequestException);
            expect(transaccion).not.toHaveBeenCalled();
            expect(referenciasRepository.cerrarSiPendiente).not.toHaveBeenCalled();
        });
    });

    it('rechaza la resolución por un entrenador no vinculado', async () => {
        await expect(useCase.execute(30, 9, Rol.ENTRENADOR, {
            accion: AccionReferenciaNutricional.APROBAR
        })).rejects.toBeInstanceOf(ForbiddenException);
        expect(transaccion).not.toHaveBeenCalled();
    });
});