import { Sugerencia } from '../../../domain/entities';
import { SugerenciasFactory } from '../../../domain/factories/sugerencias.factory';
import { SugerenciaOrmEntity } from '../entities';

export class SugerenciaOrmMapper {
    static toOrm(sugerencia: Sugerencia): SugerenciaOrmEntity {
        const orm = new SugerenciaOrmEntity();
        const id = sugerencia.getId();
        if (id !== null) orm.id = id;
        orm.entrenadorId = sugerencia.getEntrenadorId();
        orm.boxeadorId = sugerencia.getBoxeadorId();
        orm.texto = sugerencia.getTexto();
        orm.estado = sugerencia.getEstado();
        orm.fechaEnvio = sugerencia.getFechaEnvio();
        orm.fechaResolucion = sugerencia.getFechaResolucion();
        return orm;
    }

    static toDomain(orm: SugerenciaOrmEntity): Sugerencia {
        return SugerenciasFactory.reconstruir({
            id: orm.id,
            entrenadorId: orm.entrenadorId,
            boxeadorId: orm.boxeadorId,
            texto: orm.texto,
            estado: orm.estado,
            fechaEnvio: orm.fechaEnvio,
            fechaResolucion: orm.fechaResolucion
        });
    }
}
