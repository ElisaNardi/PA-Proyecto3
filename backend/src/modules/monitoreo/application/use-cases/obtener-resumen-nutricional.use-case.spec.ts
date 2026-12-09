import { ForbiddenException } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';
import { ReferenciasNutricionalesFactory, RegistrosConsumoFactory } from '../../domain/factories';
import { ObtenerResumenNutricionalUseCase } from './obtener-resumen-nutricional.use-case';

describe('ObtenerResumenNutricionalUseCase', () => {
    const registrosRepository = {
        save: jest.fn(),
        findByBoxeadorIdAndFecha: jest.fn(),
        findByBoxeadorIdAndPeriodo: jest.fn()
    };
    const referenciasRepository = {
        findVigentesByBoxeadorId: jest.fn(),
        findPendientesByBoxeadorId: jest.fn(),
        findAprobadasEnPeriodo: jest.fn(),
        bloquearBoxeador: jest.fn(),
        aprobarSiPendiente: jest.fn(),
        cerrarSiPendiente: jest.fn(),
        findByIdWithBoxeador: jest.fn(),
        save: jest.fn()
    };
    const accesoBoxeador = { estaVinculadoAEntrenador: jest.fn() };
    const useCase = new ObtenerResumenNutricionalUseCase(registrosRepository, referenciasRepository, accesoBoxeador, 'America/Argentina/Buenos_Aires');
    const fecha = '2026-11-09';

    beforeEach(() => {
        jest.clearAllMocks();
        registrosRepository.findByBoxeadorIdAndFecha.mockResolvedValue([
            RegistrosConsumoFactory.reconstruir({
                id: 21,
                boxeadorId: 7,
                fecha: new Date(`${fecha}T00:00:00.000Z`),
                caloriasConsumidas: 1000,
                proteinasConsumidas: 40,
                carbohidratosConsumidos: 80,
                grasasConsumidas: 20
            }),
            RegistrosConsumoFactory.reconstruir({
                id: 22,
                boxeadorId: 7,
                fecha: new Date(`${fecha}T00:00:00.000Z`),
                caloriasConsumidas: 1100,
                proteinasConsumidas: 60,
                carbohidratosConsumidos: 110,
                grasasConsumidas: 30
            })
        ]);
        referenciasRepository.findVigentesByBoxeadorId.mockResolvedValue([
            ReferenciasNutricionalesFactory.reconstruir({
                id: 9,
                objetivoId: 3,
                caloriasDiarias: 2000,
                proteinas: 100,
                carbohidratos: 200,
                grasas: 50,
                fechaInicio: new Date(`${fecha}T00:00:00.000Z`),
                fechaFin: null,
                fechaPesaje: new Date('2026-11-20T00:00:00.000Z')
            })
        ]);
        referenciasRepository.findPendientesByBoxeadorId.mockResolvedValue([]);
    });

    describe('fecha por defecto: "hoy" en la zona horaria configurada', () => {
        afterEach(() => {
            jest.useRealTimers();
        });

        it('a las 22:00 en Argentina (01:00 UTC del día siguiente) consulta el día argentino', async () => {
            jest.useFakeTimers({ now: new Date('2026-12-10T01:00:00Z') });

            await useCase.execute(7, 7, Rol.BOXEADOR, {});

            expect(registrosRepository.findByBoxeadorIdAndFecha).toHaveBeenCalledWith(7, '2026-12-09');
        });

        it('una fecha explícita tiene prioridad', async () => {
            jest.useFakeTimers({ now: new Date('2026-12-10T01:00:00Z') });

            await useCase.execute(7, 7, Rol.BOXEADOR, { fecha: '2026-12-01' });

            expect(registrosRepository.findByBoxeadorIdAndFecha).toHaveBeenCalledWith(7, '2026-12-01');
        });
    });

    it('suma las entradas del día y compara calorías y macros con la referencia', async () => {
        const resumen = await useCase.execute(7, 7, Rol.BOXEADOR, { fecha });

        expect(registrosRepository.findByBoxeadorIdAndFecha).toHaveBeenCalledWith(7, fecha);
        expect(resumen.entradas).toHaveLength(2);
        expect(resumen.consumoDiario).toEqual({
            caloriasConsumidas: 2100,
            proteinasConsumidas: 100,
            carbohidratosConsumidos: 190,
            grasasConsumidas: 50
        });
        expect(resumen.progreso).toMatchObject({
            calorias: { porcentaje: 105, estado: 'EXCEDIDO' },
            proteinas: { porcentaje: 100, estado: 'EN_RANGO' },
            carbohidratos: { porcentaje: 95, estado: 'POR_DEBAJO' },
            grasas: { porcentaje: 100, estado: 'EN_RANGO' }
        });
    });

    it('devuelve los consumos aunque todavía no exista una referencia vigente', async () => {
        referenciasRepository.findVigentesByBoxeadorId.mockResolvedValue([]);

        const resumen = await useCase.execute(7, 7, Rol.BOXEADOR, { fecha });

        expect(resumen.referenciaVigente).toBeNull();
        expect(resumen.progreso).toBeNull();
        expect(resumen.consumoDiario.caloriasConsumidas).toBe(2100);
    });

    it('impide consultar los datos diarios de otro boxeador', async () => {
        await expect(useCase.execute(7, 8, Rol.BOXEADOR, { fecha })).rejects.toBeInstanceOf(ForbiddenException);

        expect(registrosRepository.findByBoxeadorIdAndFecha).not.toHaveBeenCalled();
        expect(referenciasRepository.findVigentesByBoxeadorId).not.toHaveBeenCalled();
    });

    it('permite al entrenador vinculado consultar el resumen', async () => {
        accesoBoxeador.estaVinculadoAEntrenador.mockResolvedValue(true);

        await expect(useCase.execute(7, 4, Rol.ENTRENADOR, { fecha })).resolves.toMatchObject({ fecha });
        expect(accesoBoxeador.estaVinculadoAEntrenador).toHaveBeenCalledWith(7, 4);
    });
});