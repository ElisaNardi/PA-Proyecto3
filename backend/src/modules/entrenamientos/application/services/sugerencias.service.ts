import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BoxeadorFinder } from '../../../usuarios/application/services';
import { EstadoSugerencia } from '../../domain/enums';
import { SugerenciasRepository } from '../../infrastructure/persistence/repositories/sugerencias.repository';

@Injectable()
export class SugerenciasService {
    constructor(private readonly repo: SugerenciasRepository, private readonly boxeadores: BoxeadorFinder) {}

    async enviar(boxeadorId: number, usuarioId: number, texto: string) {
        this.validarIdentidad(boxeadorId, usuarioId);
        const entrenadorId = (await this.boxeadores.findOrFail(boxeadorId)).getEntrenadorId();
        if (entrenadorId === null) throw new ForbiddenException('Primero necesitás vincularte con un entrenador.');
        return this.repo.crear(boxeadorId, entrenadorId, texto);
    }

    listarPropias(boxeadorId: number, usuarioId: number) {
        this.validarIdentidad(boxeadorId, usuarioId);
        return this.repo.listar({ boxeadorId });
    }

    listarRecibidas(entrenadorId: number, usuarioId: number, estado?: EstadoSugerencia) {
        this.validarIdentidad(entrenadorId, usuarioId);
        return this.repo.listar(estado ? { entrenadorId, estado } : { entrenadorId });
    }

    async resolver(id: number, entrenadorId: number, estado: EstadoSugerencia.TOMADA_EN_CUENTA | EstadoSugerencia.NO_TOMADA_EN_CUENTA) {
        const sugerencia = await this.repo.buscar(id);
        if (!sugerencia) throw new NotFoundException('La sugerencia no existe.');
        if (sugerencia.entrenadorId !== entrenadorId) throw new ForbiddenException();
        // La escritura también comprueba el estado para evitar dos resoluciones simultáneas.
        if (!await this.repo.resolver(id, entrenadorId, estado)) {
            throw new ConflictException('La sugerencia ya fue resuelta.');
        }
    }

    private validarIdentidad(id: number, usuarioId: number) {
        if (id !== usuarioId) throw new ForbiddenException();
    }
}
