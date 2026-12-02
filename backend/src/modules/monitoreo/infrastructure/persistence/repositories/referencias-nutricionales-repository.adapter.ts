import { Injectable } from '@nestjs/common';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { IReferenciasNutricionalesRepository } from '../../../domain/ports';
import { ReferenciaNutricional } from '../../../domain/entities';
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

        return referencias.map(ReferenciaNutricionalOrmMapper.toDomain);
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

        return referencias.map(ReferenciaNutricionalOrmMapper.toDomain);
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

    async save(referencia: ReferenciaNutricional): Promise<ReferenciaNutricional> {
        const guardada = await this.gestor.actual.save(ReferenciaNutricionalOrmMapper.toOrm(referencia));
        return ReferenciaNutricionalOrmMapper.toDomain(guardada);
    }
}