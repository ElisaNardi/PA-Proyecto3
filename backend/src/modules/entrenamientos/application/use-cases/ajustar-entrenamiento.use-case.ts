import { Inject, Injectable } from '@nestjs/common';
import {type IUnitOfWork,UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { AjustarEntrenamientoDto } from '../dtos/ajustar-entrenamiento.dto';
import { AjustarEntrenamientoResponse } from'../responses/entrenamiento.response';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { AdvertenciasLesionesService } from '../services/advertencias-lesiones.service';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';

@Injectable()
export class AjustarEntrenamientoUseCase {

    constructor(

        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,
        private readonly finder: EntrenamientoFinder,
        private readonly accesoValidator: AccesoEntrenamientoValidator,
        private readonly advertenciasService: AdvertenciasLesionesService

    ) {}

    async execute(
        entrenamientoId: number,
        entrenadorId: number,
        dto: AjustarEntrenamientoDto
    ): Promise<AjustarEntrenamientoResponse> {

        return this.uow.runInTransaction(async () => {

            // 1. Recuperar y bloquear el entrenamiento.
            const entrenamiento = await this.finder.findOrFail(
                entrenamientoId,
                true
            );

            // 2. Verificar que sea el entrenador responsable.
            await this.accesoValidator.validarEntrenador(
                entrenamiento,
                entrenadorId
            );

            // 3. Consultar nuevamente las lesiones activas.
            // No se impide la modificación si existen lesiones.
            const advertencias = await this.advertenciasService.obtener(
                entrenamiento.getBoxeadorId(),
                entrenadorId
            );

            // 4. Conservar los valores que no fueron enviados.
            const tipo =
                dto.tipoEntrenamiento ?? entrenamiento.getTipo();

            const fechaInicio =
                dto.fechaInicio === undefined
                    ? entrenamiento.getFechaInicio()
                    : new Date(dto.fechaInicio);

            // Distinguir entre omitir la fecha y eliminarla.
            const fechaFin =
                dto.fechaFin === undefined
                    ? entrenamiento.getFechaFin()
                    : dto.fechaFin === null
                        ? null
                        : new Date(dto.fechaFin);

            const fechaPelea =
                dto.fechaPelea === undefined
                    ? entrenamiento.getFechaPelea()
                    : dto.fechaPelea === null
                        ? null
                        : new Date(dto.fechaPelea);

            // 5. Modificar el dominio.
            // La entidad verifica las reglas de negocio.
            entrenamiento.ajustar(
                tipo,
                fechaInicio,
                fechaFin,
                fechaPelea
            );

            // 6. Persistir los cambios.
            const actualizado = await this.repo.update(
                entrenamiento
            );

            // 7. Devolver el entrenamiento actualizado
            // junto con las advertencias.
            return EntrenamientosResponseMapper.toAjusteResponse(
                actualizado,
                advertencias
            );
        });
    }
}