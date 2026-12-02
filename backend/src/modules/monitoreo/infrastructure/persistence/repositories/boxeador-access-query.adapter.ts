import { Injectable } from '@nestjs/common';

import { GestorEntityManager } from '../../../../../shared/infrastructure/unit-of-work';
import { IBoxeadorAccessQuery } from '../../../domain/ports';
import { BoxeadorOrmEntity } from '../../../../usuarios/infrastructure/persistence/entities';

@Injectable()
export class BoxeadorAccessQueryAdapter implements IBoxeadorAccessQuery {
    constructor(private readonly gestor: GestorEntityManager) {}

    async estaVinculadoAEntrenador(idBoxeador: number, idEntrenador: number): Promise<boolean> {
        const boxeador = await this.gestor.actual.findOne(BoxeadorOrmEntity, {
            where: { id: idBoxeador },
            select: { id: true, entrenadorId: true }
        });
        return boxeador?.entrenadorId === idEntrenador;
    }
}