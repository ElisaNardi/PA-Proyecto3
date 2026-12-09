import { Injectable } from '@nestjs/common';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { IObjetivosQuery } from '../../../domain/ports';
import { ObjetivoOrmEntity } from '../entities';

@Injectable()
export class ObjetivosQueryAdapter implements IObjetivosQuery {
    constructor(private readonly gestor: GestorEntityManager) {}

    async findByIdForBoxeador(idObjetivo: number, idBoxeador: number) {
        const objetivo = await this.gestor.actual
            .createQueryBuilder(ObjetivoOrmEntity, 'objetivo')
            .innerJoin('objetivo.entrenamiento', 'entrenamiento')
            .where('objetivo.id = :idObjetivo', { idObjetivo })
            .andWhere('entrenamiento.boxeadorId = :idBoxeador', { idBoxeador })
            .getOne();

        return objetivo ? { pesoObjetivo: objetivo.pesoObjetivo } : null;
    }
}