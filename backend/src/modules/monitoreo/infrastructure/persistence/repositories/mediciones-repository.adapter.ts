import { Injectable } from '@nestjs/common';
import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work/gestor-entity-manager';
import { MedicionFisica } from '../../../domain/entities/medicion-fisica.entity';
import { IMedicionesRepository } from '../../../domain/ports/mediciones-repository.port';
import { MedicionFisicaOrmMapper } from '../mappers/medicion-fisica-orm.mapper';
import { MedicionFisicaOrmEntity } from '../entities/medicion-fisica.orm-entity';

@Injectable()
export class MedicionesRepository implements IMedicionesRepository {
  constructor(private readonly gestor: GestorEntityManager) {}

  async save(m: MedicionFisica) {
    const saved = await this.gestor.actual.save(MedicionFisicaOrmMapper.toOrm(m));
    return MedicionFisicaOrmMapper.toDomain(saved);
  }

  async findByBoxeador(boxeadorId: number, desde?: Date, hasta?: Date) {
    const qb = this.gestor.actual.createQueryBuilder(MedicionFisicaOrmEntity, 'm')
      .where('m.boxeadorId = :boxeadorId', { boxeadorId });
    if (desde) qb.andWhere('m.fecha >= :desde', { desde });
    if (hasta) qb.andWhere('m.fecha <= :hasta', { hasta });
    return (await qb.orderBy('m.fecha', 'ASC').addOrderBy('m.id', 'ASC').getMany())
      .map((orm) => MedicionFisicaOrmMapper.toDomain(orm));
  }

  async findUltimaPorBoxeadores(ids: number[]) {
    if (ids.length === 0) return [];
    const rows = await this.gestor.actual.createQueryBuilder(MedicionFisicaOrmEntity, 'm')
      .where('m.boxeadorId IN (:...ids)', { ids })
      .andWhere(`m.id = (SELECT m2.id FROM mediciones_fisicas m2
                         WHERE m2."boxeadorId" = m."boxeadorId"
                         ORDER BY m2.fecha DESC, m2.id DESC LIMIT 1)`)
      .getMany();
    return rows.map((orm) => MedicionFisicaOrmMapper.toDomain(orm));
  }
}