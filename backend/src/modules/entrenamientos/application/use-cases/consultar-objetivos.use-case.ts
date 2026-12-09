import { Inject, Injectable } from '@nestjs/common';
import { Rol } from '../../../../shared/domain/enums';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { ObjetivoResponse } from '../responses/objetivo.response';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { EntrenamientoNoEncontradoException } from'../exceptions/entrenamiento-no-encontrado.exception';

@Injectable()
export class ConsultarObjetivosUseCase {

    constructor(
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,
        private readonly accesoValidator: AccesoEntrenamientoValidator

    ) {}

    // Permite consultar los objetivos al boxeador propietario
    // o al entrenador que lo tiene vinculado.
    async execute(
        entrenamientoId: number,
        usuarioId: number,
        rol: Rol
    ): Promise<ObjetivoResponse[]> {

        // 1. Recuperar el entrenamiento.
        const entrenamiento = await this.repo.findById(
            entrenamientoId
        );
        if (entrenamiento === null) {
            throw new EntrenamientoNoEncontradoException();
        }

        // 2. Comprobar los permisos de consulta.
        await this.accesoValidator.validarConsulta(
            entrenamiento,
            usuarioId,
            rol
        );

        // 3. Transformar cada objetivo en una respuesta para la API.
        return entrenamiento.getObjetivos().map(
            objetivo =>
                EntrenamientosResponseMapper.toObjetivoResponse(
                    objetivo
                )
        );
    }
}