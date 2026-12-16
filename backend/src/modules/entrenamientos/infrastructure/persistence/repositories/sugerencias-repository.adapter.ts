import { Injectable } from '@nestjs/common';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';

import { Sugerencia } from '../../../domain/entities';
import { EstadoSugerencia } from '../../../domain/enums';
import type { FiltroSugerencias, ISugerenciasRepository, SugerenciaConBoxeador } from '../../../domain/ports';

import { SugerenciaOrmEntity } from '../entities';
import { SugerenciaOrmMapper } from '../mappers/sugerencia-orm.mapper';

@Injectable()
export class SugerenciasRepository implements ISugerenciasRepository {
    constructor(private readonly gestor: GestorEntityManager) {}

    async save(sugerencia: Sugerencia): Promise<Sugerencia> {
        const guardada = await this.gestor.actual.save(SugerenciaOrmMapper.toOrm(sugerencia));
        return SugerenciaOrmMapper.toDomain(guardada);
    }

    async findById(id: number): Promise<Sugerencia | null> {
        const fila = await this.gestor.actual.findOneBy(SugerenciaOrmEntity, { id });
        return fila ? SugerenciaOrmMapper.toDomain(fila) : null;
    }

    async findByFiltro(filtro: FiltroSugerencias): Promise<SugerenciaConBoxeador[]> {
        const filas = await this.gestor.actual.find(SugerenciaOrmEntity, {
            where: filtro,
            relations: { boxeador: { usuario: true } },
            order: { id: 'DESC' }
        });
        return filas.map((fila) => ({
            sugerencia: SugerenciaOrmMapper.toDomain(fila),
            nombreBoxeador: fila.boxeador.usuario.nombre
        }));
    }

    async resolverSiPendiente(sugerencia: Sugerencia): Promise<boolean> {
        const resultado = await this.gestor.actual.update(SugerenciaOrmEntity,
            { id: sugerencia.getId()!, estado: EstadoSugerencia.PENDIENTE },
            { estado: sugerencia.getEstado(), fechaResolucion: sugerencia.getFechaResolucion() }
        );
        return resultado.affected === 1;
    }
}
