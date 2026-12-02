import { Injectable } from '@nestjs/common';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { IMedicionesFisicasQuery } from '../../../domain/ports';
import { MedicionFisicaOrmEntity } from '../entities';

@Injectable()
export class MedicionesFisicasQueryAdapter implements IMedicionesFisicasQuery {
    constructor(private readonly gestor: GestorEntityManager) {}

    async findUltimoPeso(idBoxeador: number): Promise<number | null> {
        const medicion = await this.gestor.actual
            .createQueryBuilder(MedicionFisicaOrmEntity, 'medicion')
            .where('medicion.boxeadorId = :idBoxeador', { idBoxeador })
            .orderBy('medicion.fecha', 'DESC')
            .addOrderBy('medicion.id', 'DESC')
            .getOne();

        return medicion?.peso ?? null;
    }
}