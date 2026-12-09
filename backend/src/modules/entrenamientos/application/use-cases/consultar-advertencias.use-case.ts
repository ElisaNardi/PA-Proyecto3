import { Injectable } from '@nestjs/common';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { AdvertenciasLesionesService } from'../services/advertencias-lesiones.service';
import { AdvertenciaLesionResponse } from'../responses/asignar-entrenamiento.response';

@Injectable()
export class ConsultarAdvertenciasUseCase {

    constructor(
        private readonly finder: EntrenamientoFinder,
        private readonly accesoValidator: AccesoEntrenamientoValidator,
        private readonly advertenciasService: AdvertenciasLesionesService
    ) {}

    async execute(
        entrenamientoId: number,
        entrenadorId: number
    ): Promise<AdvertenciaLesionResponse[]> {

        // Recuperar el entrenamiento que se desea ajustar.
        const entrenamiento = await this.finder.findOrFail(
            entrenamientoId
        );

        // Verificar los permisos del entrenador.
        await this.accesoValidator.validarEntrenador(
            entrenamiento,
            entrenadorId
        );

        // Obtener las lesiones sin modificar ningún dato.
        return this.advertenciasService.obtener(
            entrenamiento.getBoxeadorId(),
            entrenadorId
        );
    }
}