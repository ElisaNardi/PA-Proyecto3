import { type GestorEntityManager } from "../../../../shared/infrastructure/unit-of-work";

import { type ReferenciaNutricional } from "../../../monitoreo/domain/entities";
import { type IReferenciasNutricionalesRepository } from "../../../monitoreo/domain/ports";

import { ConsumosLector } from "./consumos.lector";

describe('ConsumosLector', () => {
    const findVigentesByBoxeadorId = jest.fn<Promise<ReferenciaNutricional[]>, [number]>();
    const referencias = { findVigentesByBoxeadorId } as unknown as IReferenciasNutricionalesRepository;

    const consulta = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn()
    };
    const gestor = { actual: { createQueryBuilder: jest.fn(() => consulta) } } as unknown as GestorEntityManager;

    const lector = new ConsumosLector(gestor, referencias);

    beforeEach(() => {
        findVigentesByBoxeadorId.mockReset();
        consulta.getMany.mockReset();
        consulta.andWhere.mockClear();
    });

    describe('findMetaDiariaVigente', () => {
        it('devuelve las calorías de la referencia vigente más nueva', async () => {
            findVigentesByBoxeadorId.mockResolvedValue([
                { getCaloriasDiarias: () => 2200 },
                { getCaloriasDiarias: () => 1800 }
            ] as unknown as ReferenciaNutricional[]);

            await expect(lector.findMetaDiariaVigente(7, new Date('2026-10-26'))).resolves.toBe(2200);
        });

        it('devuelve null si no hay referencia vigente', async () => {
            findVigentesByBoxeadorId.mockResolvedValue([]);

            await expect(lector.findMetaDiariaVigente(7, new Date('2026-10-26'))).resolves.toBeNull();
        });
    });

    describe('findConsumosEntre', () => {
        it('devuelve las calorías por día sumando los registros del mismo día', async () => {
            consulta.getMany.mockResolvedValue([
                { fecha: new Date('2026-10-24'), caloriasConsumidas: '800.00' },
                { fecha: new Date('2026-10-24'), caloriasConsumidas: 1200 },
                { fecha: new Date('2026-10-25'), caloriasConsumidas: 2100 }
            ]);

            const consumos = await lector.findConsumosEntre(7, new Date('2026-10-24'), new Date('2026-10-26'));

            expect(consumos).toEqual([
                { fecha: new Date('2026-10-24'), calorias: 2000 },
                { fecha: new Date('2026-10-25'), calorias: 2100 }
            ]);
        });

        it('incluye todo el día "hasta" en la consulta', async () => {
            consulta.getMany.mockResolvedValue([]);

            await lector.findConsumosEntre(7, new Date('2026-10-24'), new Date('2026-10-26'));

            expect(consulta.andWhere).toHaveBeenCalledWith(
                'registro.fecha >= :desde AND registro.fecha <= :hasta',
                { desde: new Date('2026-10-24'), hasta: new Date('2026-10-26T23:59:59.999Z') }
            );
        });
    });
});
