import { Injectable } from '@nestjs/common';
import { Rol } from '../../../../shared/domain/enums';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { EntrenamientoDetalleResponse } from'../responses/entrenamiento.response';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';

@Injectable()
export class ObtenerEntrenamientoUseCase {

    constructor(
        private readonly finder: EntrenamientoFinder,
        private readonly accesoValidator: AccesoEntrenamientoValidator
    ) {}

    // HU-03: consultar el detalle de una planificación.
    async execute(
        entrenamientoId: number,
        usuarioId: number,
        rol: Rol
    ): Promise<EntrenamientoDetalleResponse> {

        // 1. Recuperar el entrenamiento completo.
        const entrenamiento = await this.finder.findOrFail(
            entrenamientoId
        );

        // 2. Verificar que el usuario tenga permiso para consultarlo.
        await this.accesoValidator.validarConsulta(
            entrenamiento,
            usuarioId,
            rol
        );

        // 3. Transformar el dominio en la respuesta de la API.
        return EntrenamientosResponseMapper.toDetalle(
            entrenamiento,
            rol === Rol.ENTRENADOR && entrenamiento.getEntrenadorId() === usuarioId
        );
    }
}
