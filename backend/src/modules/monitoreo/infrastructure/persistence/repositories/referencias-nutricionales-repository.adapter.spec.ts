import { IsNull } from 'typeorm';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';

import { BoxeadorOrmEntity } from '../../../../usuarios/infrastructure/persistence/entities';
import { ReferenciaNutricionalOrmEntity } from '../entities';
import { ReferenciasNutricionalesRepository } from './referencias-nutricionales-repository.adapter';

describe('ReferenciasNutricionalesRepository: UPDATE condicional', () => {
    let update: jest.Mock;
    let createQueryBuilder: jest.Mock;
    let repo: ReferenciasNutricionalesRepository;

    beforeEach(() => {
        update = jest.fn();
        createQueryBuilder = jest.fn();
        repo = new ReferenciasNutricionalesRepository({ actual: { update, createQueryBuilder } } as unknown as GestorEntityManager);
    });

    it.each([[1, true], [0, false]])('aprobarSiPendiente con affected %i → %p', async (affected, esperado) => {
        update.mockResolvedValue({ affected });

        await expect(repo.aprobarSiPendiente(30)).resolves.toBe(esperado);

        expect(update).toHaveBeenCalledWith(
            ReferenciaNutricionalOrmEntity,
            { id: 30, aprobada: false, fechaFin: IsNull() },
            { aprobada: true }
        );
    });

    it.each([[1, true], [0, false]])('cerrarSiPendiente con affected %i → %p', async (affected, esperado) => {
        const fin = new Date('2026-12-09T10:00:00Z');
        update.mockResolvedValue({ affected });

        await expect(repo.cerrarSiPendiente(30, fin)).resolves.toBe(esperado);

        expect(update).toHaveBeenCalledWith(
            ReferenciaNutricionalOrmEntity,
            { id: 30, aprobada: false, fechaFin: IsNull() },
            { fechaFin: fin }
        );
    });

    it('bloquearBoxeador toma un lock pessimistic_write sobre la fila del boxeador', async () => {
        const qb = { setLock: jest.fn().mockReturnThis(), where: jest.fn().mockReturnThis(), getOne: jest.fn().mockResolvedValue({ id: 8 }) };
        createQueryBuilder.mockReturnValue(qb);

        await repo.bloquearBoxeador(8);

        expect(createQueryBuilder).toHaveBeenCalledWith(BoxeadorOrmEntity, 'boxeador');
        expect(qb.setLock).toHaveBeenCalledWith('pessimistic_write');
        expect(qb.where).toHaveBeenCalledWith('boxeador.id = :idBoxeador', { idBoxeador: 8 });
        expect(qb.getOne).toHaveBeenCalledTimes(1);
    });
});
