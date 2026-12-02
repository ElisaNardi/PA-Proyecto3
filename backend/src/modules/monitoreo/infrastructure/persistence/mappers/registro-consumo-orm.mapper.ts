import { RegistrosConsumoFactory } from '../../../domain/factories';
import { RegistroConsumo } from '../../../domain/entities';
import { RegistroConsumoOrmEntity } from '../entities';

export class RegistroConsumoOrmMapper {
    static toOrm(domain: RegistroConsumo): RegistroConsumoOrmEntity {
        const orm = new RegistroConsumoOrmEntity();
        const id = domain.getId();

        if (id !== null) orm.id = id;
        orm.boxeadorId = domain.getBoxeadorId();
        orm.fecha = domain.getFecha();
        orm.caloriasConsumidas = domain.getCaloriasConsumidas();
        orm.proteinasConsumidas = domain.getProteinasConsumidas();
        orm.carbohidratosConsumidos = domain.getCarbohidratosConsumidos();
        orm.grasasConsumidas = domain.getGrasasConsumidas();
        return orm;
    }

    static toDomain(orm: RegistroConsumoOrmEntity): RegistroConsumo {
        return RegistrosConsumoFactory.reconstruir({
            id: orm.id,
            boxeadorId: orm.boxeadorId,
            fecha: orm.fecha,
            caloriasConsumidas: orm.caloriasConsumidas,
            proteinasConsumidas: orm.proteinasConsumidas,
            carbohidratosConsumidos: orm.carbohidratosConsumidos,
            grasasConsumidas: orm.grasasConsumidas
        });
    }
}