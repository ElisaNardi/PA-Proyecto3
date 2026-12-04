import { ReferenciasNutricionalesFactory } from '../../../domain/factories';
import { ReferenciaNutricional } from '../../../domain/entities';
import { ReferenciaNutricionalOrmEntity } from '../entities';

export class ReferenciaNutricionalOrmMapper {
    static toOrm(domain: ReferenciaNutricional): ReferenciaNutricionalOrmEntity {
        const orm = new ReferenciaNutricionalOrmEntity();
        const id = domain.getId();

        if (id !== null) orm.id = id;
        orm.objetivoId = domain.getObjetivoId();
        orm.caloriasDiarias = domain.getCaloriasDiarias();
        orm.proteinas = domain.getProteinas();
        orm.carbohidratos = domain.getCarbohidratos();
        orm.grasas = domain.getGrasas();
        orm.fechaInicio = domain.getFechaInicio();
        orm.fechaFin = domain.getFechaFin();
        orm.fechaPesaje = domain.getFechaPesaje();
        orm.aprobada = domain.estaAprobada();
        return orm;
    }

    static toDomain(orm: ReferenciaNutricionalOrmEntity): ReferenciaNutricional {
        return ReferenciasNutricionalesFactory.reconstruir({
            id: orm.id,
            objetivoId: orm.objetivoId,
            caloriasDiarias: orm.caloriasDiarias,
            proteinas: orm.proteinas,
            carbohidratos: orm.carbohidratos,
            grasas: orm.grasas,
            fechaInicio: orm.fechaInicio,
            fechaFin: orm.fechaFin,
            fechaPesaje: orm.fechaPesaje,
            aprobada: orm.aprobada
        });
    }
}