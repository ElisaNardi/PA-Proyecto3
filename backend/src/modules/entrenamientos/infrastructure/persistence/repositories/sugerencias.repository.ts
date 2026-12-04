import { Injectable } from '@nestjs/common';
import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { EstadoSugerencia } from '../../../domain/enums';
import { SugerenciaOrmEntity } from '../entities';

type Filtro = Partial<Pick<SugerenciaOrmEntity, 'boxeadorId' | 'entrenadorId' | 'estado'>>;

@Injectable()
export class SugerenciasRepository {
    constructor(private readonly gestor: GestorEntityManager) {}

    async crear(boxeadorId: number, entrenadorId: number, texto: string) {
        const fila = Object.assign(new SugerenciaOrmEntity(), {
            boxeadorId, entrenadorId, texto, estado: EstadoSugerencia.PENDIENTE, fechaEnvio: new Date(),
        });
        const guardada = await this.gestor.actual.save(fila);
        return { idSugerencia: guardada.id, texto: guardada.texto, estado: guardada.estado };
    }

    buscar(id: number) {
        return this.gestor.actual.findOneBy(SugerenciaOrmEntity, { id });
    }

    async listar(filtro: Filtro) {
        const filas = await this.gestor.actual.find(SugerenciaOrmEntity, {
            where: filtro,
            relations: { boxeador: { usuario: true } },
            order: { id: 'DESC' },
        });
        return filas.map(fila => ({
            idSugerencia: fila.id,
            boxeadorId: fila.boxeadorId,
            nombreBoxeador: fila.boxeador.usuario.nombre,
            texto: fila.texto,
            estado: fila.estado,
            fechaEnvio: fila.fechaEnvio,
            fechaResolucion: fila.fechaResolucion,
        }));
    }

    async resolver(id: number, entrenadorId: number, estado: EstadoSugerencia) {
        const resultado = await this.gestor.actual.update(SugerenciaOrmEntity,
            { id, entrenadorId, estado: EstadoSugerencia.PENDIENTE },
            { estado, fechaResolucion: new Date() },
        );
        return resultado.affected === 1;
    }
}
