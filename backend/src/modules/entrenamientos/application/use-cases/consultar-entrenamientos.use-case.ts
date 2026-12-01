import {Inject,Injectable, BadRequestException,ForbiddenException} from '@nestjs/common';
import { Rol } from '../../../../shared/domain/enums';
import {type IEntrenamientosRepository, ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { ConsultarEntrenamientosQueryDto } from'../dtos/consultar-entrenamientos-query.dto';
import { EntrenamientoResumenResponse } from'../responses/entrenamiento.response';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';

@Injectable()
export class ConsultarEntrenamientosUseCase {

    constructor(
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,
        private readonly accesoValidator: AccesoEntrenamientoValidator

    ) {}

    async execute(
        usuarioId: number,
        rol: Rol,
        query: ConsultarEntrenamientosQueryDto
    ): Promise<EntrenamientoResumenResponse[]> {
        let boxeadorId: number;
        // 1. Determinar qué boxeador se está consultando.
        if (rol === Rol.BOXEADOR) {
            // Un boxeador no puede consultar la lista de otro.
            if (
                query.boxeadorId !== undefined &&
                query.boxeadorId !== usuarioId
            ) {
                throw new ForbiddenException(
                    'Solo puede consultar sus propios entrenamientos'
                );
            }
            // Utilizar el ID del usuario autenticado.
            boxeadorId = usuarioId;

        } else if (rol === Rol.ENTRENADOR) {
            // El entrenador debe indicar un boxeador.
            if (query.boxeadorId === undefined) {
                throw new BadRequestException(
                    'Debe indicar el boxeadorId'
                );
            }
            boxeadorId = query.boxeadorId;
            // Comprobar que se encuentre vinculado al entrenador.
            await this.accesoValidator.validarVinculo(
                boxeadorId,
                usuarioId
            );

        } else {
            throw new ForbiddenException();
        }

        // 2. Recuperar los entrenamientos del boxeador.
        let entrenamientos = await this.repo.findByBoxeadorId(
            boxeadorId
        );

        // Si consulta un entrenador, mostrar únicamente aquellos
        // de los que es responsable.
        if (rol === Rol.ENTRENADOR) {
            entrenamientos = entrenamientos.filter(
                e => e.getEntrenadorId() === usuarioId
            );
        }

        // 3. Aplicar el filtro de estado, si fue solicitado.
        if (query.estado !== undefined) {
            entrenamientos = entrenamientos.filter(
                entrenamiento =>
                    entrenamiento.getEstado() === query.estado
            );
        }

        // 4. Transformar cada entrenamiento en un resumen.
        return entrenamientos.map(
            entrenamiento =>
                EntrenamientosResponseMapper.toResumen(entrenamiento)
        );
    }
}