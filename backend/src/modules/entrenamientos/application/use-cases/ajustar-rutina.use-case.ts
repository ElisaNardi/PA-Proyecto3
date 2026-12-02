import {Inject, Injectable, BadRequestException } from '@nestjs/common';
import { type IUnitOfWork, UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository, ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientosFactory } from'../../domain/factories/entrenamientos.factory';
import { AjustarRutinaDto } from '../dtos/ajustar-rutina.dto';
import { AjustarRutinaResponse } from'../responses/entrenamiento.response';
import { EntrenamientoFinder } from'../services/entrenamiento.finder';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { EntrenamientosInputMapper } from '../mappers/entrenamientos-input.mapper';
import { EntrenamientosResponseMapper } from '../mappers/entrenamientos-response.mapper';

@Injectable()
export class AjustarRutinaUseCase {

    constructor(

        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,

        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,

        private readonly finder: EntrenamientoFinder,

        private readonly accesoValidator: AccesoEntrenamientoValidator

    ) {}

    async execute(
        rutinaId: number,
        entrenadorId: number,
        dto: AjustarRutinaDto
    ): Promise<AjustarRutinaResponse> {

        return this.uow.runInTransaction(async () => {

            // 1. Recuperar y bloquear el entrenamiento propietario.
            const entrenamiento =
                await this.finder.findByRutinaOrFail(
                    rutinaId,
                    true
                );

            // 2. Validar los permisos del entrenador.
            await this.accesoValidator.validarEntrenador(
                entrenamiento,
                entrenadorId
            );

            // 3. Recuperar la rutina que se desea modificar.
            const rutina = this.finder.buscarRutina(
                entrenamiento,
                rutinaId
            );

            // Si no se proporcionó alguna operación, utilizar [].
            const nuevosDto = dto.ejerciciosNuevos ?? [];
            const editarDto = dto.ejerciciosAEditar ?? [];
            const eliminarIds = dto.ejerciciosAEliminar ?? [];

            // 4. Obtener los identificadores de los ejercicios a editar.
            const editarIds = editarDto.map(
                ejercicio => ejercicio.idEjercicio
            );

            // No editar dos veces el mismo ejercicio.
            if (new Set(editarIds).size !== editarIds.length) {

                throw new BadRequestException(
                    'No se puede editar dos veces el mismo ejercicio'
                );
            }

            // No permitir editar y eliminar el mismo ejercicio.
            if (editarIds.some(id => eliminarIds.includes(id))) {

                throw new BadRequestException(
                    'No se puede editar y eliminar el mismo ejercicio'
                );
            }

            // 5. Verificar que todos los ejercicios que se desean
            // eliminar pertenezcan a esta rutina.
            for (const id of eliminarIds) {

                this.finder.buscarEjercicio(rutina, id);
            }

            // Verificar también los ejercicios que serán editados.
            for (const datos of editarDto) {

                this.finder.buscarEjercicio(
                    rutina,
                    datos.idEjercicio
                );
            }

            // 6. Construir los ejercicios nuevos mediante la Factory.
            const ejerciciosNuevos = nuevosDto.map(
                datos => EntrenamientosFactory.crearEjercicio(
                    EntrenamientosInputMapper.toEjercicioInput(datos)
                )
            );

            // 7. Agregar y eliminar ejercicios.
            // La entidad Rutina verifica que conserve al menos uno
            // y que no se elimine información de cumplimiento.
            rutina.ajustarEjercicios(
                ejerciciosNuevos,
                eliminarIds
            );

            // 8. Modificar los parámetros de ejercicios existentes.
            for (const datos of editarDto) {

                const ejercicio = this.finder.buscarEjercicio(
                    rutina,
                    datos.idEjercicio
                );

                // La entidad Ejercicio valida sus parámetros
                // y conserva los datos realmente realizados.
                ejercicio.modificarPlanificacion(
                    EntrenamientosInputMapper.toEjercicioInput(datos)
                );
            }

            // 9. Guardar todos los cambios mediante el repositorio.
            const actualizado = await this.repo.update(
                entrenamiento
            );

            // 10. Recuperar la rutina actualizada.
            const rutinaActualizada = this.finder.buscarRutina(
                actualizado,
                rutinaId
            );

            // El entrenamiento recuperado de la base tiene un ID.
            const entrenamientoId = actualizado.getId();

            if (entrenamientoId === null) {
                throw new Error('Entrenamiento sin identificador');
            }

            // 11. Devolver la respuesta del ajuste.
            return EntrenamientosResponseMapper
                .toAjustarRutinaResponse(
                    rutinaActualizada,
                    entrenamientoId
                );
        });
    }
}