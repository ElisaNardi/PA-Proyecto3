import { Injectable } from '@nestjs/common';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { IRegistrosConsumoRepository } from '../../../domain/ports';
import { RegistroConsumo } from '../../../domain/entities';
import { RegistroConsumoOrmEntity } from '../entities';
import { RegistroConsumoOrmMapper } from '../mappers';

@Injectable()
export class RegistrosConsumoRepository implements IRegistrosConsumoRepository {
    constructor(private readonly gestor: GestorEntityManager) {}

    async save(registro: RegistroConsumo): Promise<RegistroConsumo> {
        const guardado = await this.gestor.actual.save(RegistroConsumoOrmMapper.toOrm(registro));
        return RegistroConsumoOrmMapper.toDomain(guardado);
    }

    async findByBoxeadorIdAndFecha(idBoxeador: number, fecha: string): Promise<RegistroConsumo[]> {
        const desde = new Date(`${fecha}T00:00:00.000Z`);
        const hasta = new Date(desde.getTime() + 24 * 60 * 60 * 1000);
        const registros = await this.gestor.actual
            .createQueryBuilder(RegistroConsumoOrmEntity, 'registro')
            .where('registro.boxeadorId = :idBoxeador', { idBoxeador })
            .andWhere('registro.fecha >= :desde AND registro.fecha < :hasta', { desde, hasta })
            .orderBy('registro.fecha', 'ASC')
            .addOrderBy('registro.id', 'ASC')
            .getMany();

        return registros.map((orm) => RegistroConsumoOrmMapper.toDomain(orm));
    }
}