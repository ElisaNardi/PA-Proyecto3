import { Injectable,ForbiddenException} from '@nestjs/common';
import { Entrenamiento } from '../../domain/entities';
import { Rol } from '../../../../shared/domain/enums';
import { BoxeadorFinder } from'../../../usuarios/application/services';

@Injectable()
export class AccesoEntrenamientoValidator {
    constructor(
        private readonly boxeadorFinder: BoxeadorFinder
    ) {}
    // Verificar que el boxeador esté vinculado al entrenador.
    // Se utiliza también para consultar listas de entrenamientos.
    async validarVinculo(
        boxeadorId: number,
        entrenadorId: number
    ): Promise<void> {
        const boxeador =
            await this.boxeadorFinder.findOrFail(boxeadorId);
        if (boxeador.getEntrenadorId() !== entrenadorId) {
            throw new ForbiddenException(
                'El boxeador no está vinculado a este entrenador'
            );
        }
    }
    // HU-02 y HU-05: comprobar que el entrenador sea
    // responsable del entrenamiento y mantenga el vínculo.
    async validarEntrenador(
        entrenamiento: Entrenamiento,
        entrenadorId: number
    ): Promise<void> {
        if (entrenamiento.getEntrenadorId() !== entrenadorId) {
            throw new ForbiddenException(
                'No es el entrenador responsable del entrenamiento'
            );
        }
        await this.validarVinculo(
            entrenamiento.getBoxeadorId(),
            entrenadorId
        );
    }
    // HU-04: solamente el boxeador propietario puede
    // registrar el cumplimiento de sus actividades.
    validarBoxeador(
        entrenamiento: Entrenamiento,
        boxeadorId: number
    ): void {
        if (entrenamiento.getBoxeadorId() !== boxeadorId) {
            throw new ForbiddenException(
                'El entrenamiento pertenece a otro boxeador'
            );
        }
    }
    // HU-03: permitir la consulta al entrenador vinculado
    // o al boxeador propietario.
    async validarConsulta(
        entrenamiento: Entrenamiento,
        usuarioId: number,
        rol: Rol
    ): Promise<void> {
        if (rol === Rol.ENTRENADOR) {
            await this.validarVinculo(
                entrenamiento.getBoxeadorId(),
                usuarioId
            );
            return;
        }
        if (rol === Rol.BOXEADOR) {
            this.validarBoxeador(
                entrenamiento,
                usuarioId
            );
            return;
        }
        throw new ForbiddenException(
            'No tiene permiso para consultar el entrenamiento'
        );
    }
}
