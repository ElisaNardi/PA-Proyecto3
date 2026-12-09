import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { IReferenciasNutricionalesRepository } from '../../../domain/ports';
import { ReferenciaNutricional } from '../../../domain/entities';
import { BoxeadorOrmEntity } from '../../../../usuarios/infrastructure/persistence/entities';
import { ReferenciaNutricionalOrmEntity } from '../entities';
import { ReferenciaNutricionalOrmMapper } from '../mappers';

@Injectable()
export class ReferenciasNutricionalesRepository implements IReferenciasNutricionalesRepository {
    constructor(private readonly gestor: GestorEntityManager) {}

    async findVigentesByBoxeadorId(idBoxeador: number): Promise<ReferenciaNutricional[]> {
        const referencias = await this.gestor.actual
            .createQueryBuilder(ReferenciaNutricionalOrmEntity, 'referencia')
            .innerJoin('referencia.objetivo', 'objetivo')
            .innerJoin('objetivo.entrenamiento', 'entrenamiento')
            .where('entrenamiento.boxeadorId = :idBoxeador', { idBoxeador })
            .andWhere('referencia.fechaFin IS NULL')
            .andWhere('referencia.aprobada = true')
            .orderBy('referencia.fechaInicio', 'DESC')
            .getMany();

        return referencias.map((orm) => ReferenciaNutricionalOrmMapper.toDomain(orm));
    }

    async findPendientesByBoxeadorId(idBoxeador: number): Promise<ReferenciaNutricional[]> {
        const referencias = await this.gestor.actual
            .createQueryBuilder(ReferenciaNutricionalOrmEntity, 'referencia')
            .innerJoin('referencia.objetivo', 'objetivo')
            .innerJoin('objetivo.entrenamiento', 'entrenamiento')
            .where('entrenamiento.boxeadorId = :idBoxeador', { idBoxeador })
            .andWhere('referencia.fechaFin IS NULL')
            .andWhere('referencia.aprobada = false')
            .orderBy('referencia.fechaInicio', 'DESC')
            .getMany();

        return referencias.map((orm) => ReferenciaNutricionalOrmMapper.toDomain(orm));
    }

    async findByIdWithBoxeador(idReferencia: number) {
        const referencia = await this.gestor.actual
            .createQueryBuilder(ReferenciaNutricionalOrmEntity, 'referencia')
            .innerJoinAndSelect('referencia.objetivo', 'objetivo')
            .innerJoinAndSelect('objetivo.entrenamiento', 'entrenamiento')
            .innerJoinAndSelect('entrenamiento.boxeador', 'boxeador')
            .where('referencia.id = :idReferencia', { idReferencia })
            .getOne();

        if (!referencia) return null;
        return {
            referencia: ReferenciaNutricionalOrmMapper.toDomain(referencia),
            idBoxeador: referencia.objetivo.entrenamiento.boxeadorId,
            idEntrenador: referencia.objetivo.entrenamiento.boxeador.entrenadorId
        };
    }

    async bloquearBoxeador(idBoxeador: number): Promise<void> {
        await this.gestor.actual
            .createQueryBuilder(BoxeadorOrmEntity, 'boxeador')
            .setLock('pessimistic_write')
            .where('boxeador.id = :idBoxeador', { idBoxeador })
            .getOne();
    }

    async aprobarSiPendiente(idReferencia: number): Promise<boolean> {
        const resultado = await this.gestor.actual.update(ReferenciaNutricionalOrmEntity,
            { id: idReferencia, aprobada: false, fechaFin: IsNull() },
            { aprobada: true }
        );
        return resultado.affected === 1;
    }

    async cerrarSiPendiente(idReferencia: number, fechaFin: Date): Promise<boolean> {
        const resultado = await this.gestor.actual.update(ReferenciaNutricionalOrmEntity,
            { id: idReferencia, aprobada: false, fechaFin: IsNull() },
            { fechaFin }
        );
        return resultado.affected === 1;
    }

    async save(referencia: ReferenciaNutricional): Promise<ReferenciaNutricional> {
        const guardada = await this.gestor.actual.save(ReferenciaNutricionalOrmMapper.toOrm(referencia));
        return ReferenciaNutricionalOrmMapper.toDomain(guardada);
    }
}