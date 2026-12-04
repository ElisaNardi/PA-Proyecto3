//coordina las acciones necesarias para cumplir una operación del sistema: Permisos, consulta de lesiones, construcción y guardado

import { ForbiddenException, Inject, Injectable} from '@nestjs/common';
import {type IUnitOfWork, UNIT_OF_WORK_TOKEN } from '../../../../shared/application/unit-of-work';
import { Rol } from '../../../../shared/domain/enums';
import {BoxeadorFinder} from '../../../usuarios/application/services';
import { LesionesFacade} from '../../../lesiones/application/facades';
import { EstadoLesion} from '../../../lesiones/domain/enums';
import {type IEntrenamientosRepository, ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientosFactory} from '../../domain/factories/entrenamientos.factory';
import type { CrearEntrenamientoInput} from '../../domain/inputs/crear-entrenamiento.input';
import {AsignarEntrenamientoDto} from '../dtos/asignar-entrenamiento.dto';
import {type AsignarEntrenamientoResponse,type AdvertenciaLesionResponse} from '../responses/asignar-entrenamiento.response';
import {EntrenamientosResponseMapper} from '../mappers/entrenamientos-response.mapper';

@Injectable()
export class AsignarEntrenamientoUseCase {
    constructor(
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,
        private readonly boxeadorFinder: BoxeadorFinder,
        private readonly lesionesFacade: LesionesFacade

    ) {}
    async execute(
        entrenadorId: number,
        dto: AsignarEntrenamientoDto
    ): Promise<AsignarEntrenamientoResponse> {
        return this.uow.runInTransaction(async () => {
            const boxeador =
                await this.boxeadorFinder.findOrFail(
                    dto.boxeadorId
                );
            if (boxeador.getEntrenadorId() !== entrenadorId) {
                throw new ForbiddenException(
                    'El boxeador no está vinculado a este entrenador'
                );
            }
            const lesiones =
                await this.lesionesFacade.consultarLesiones(
                    dto.boxeadorId,
                    entrenadorId,
                    Rol.ENTRENADOR,
                    EstadoLesion.ACTIVA
                );
            const input: CrearEntrenamientoInput = {
                // Registrar quién asignó el entrenamiento.
                // El identificador proviene del JWT, no del DTO.
                entrenadorId: entrenadorId,
                
                boxeadorId: dto.boxeadorId,
                tipoEntrenamiento: dto.tipoEntrenamiento,
                fechaInicio: new Date(dto.fechaInicio),
                fechaFin: dto.fechaFin
                    ? new Date(dto.fechaFin)
                    : null,
                fechaPelea: dto.fechaPelea
                    ? new Date(dto.fechaPelea)
                    : null,
                objetivos: dto.objetivos?.map(objetivo => ({
                    descripcion: objetivo.descripcion,
                    pesoObjetivo: objetivo.pesoObjetivo ?? null
                })),
                rutinas: dto.rutinas.map(rutina => ({
                    ejercicios: rutina.ejercicios.map(e => ({
                        nombre: e.nombre,
                        descripcion: e.descripcion,
                        series: e.series,
                        repeticiones: e.repeticiones ?? null,
                        duracionSegundos: e.duracionSegundos ?? null,
                        peso: e.peso ?? null
                    }))
                }))
            };
            const entrenamiento =
                EntrenamientosFactory.crear(input);
            const entrenamientoGuardado =
                await this.repo.save(entrenamiento);
            const advertencias: AdvertenciaLesionResponse[] =
                lesiones.map(lesion => ({
                    tipo: 'LESION_ACTIVA',
                    lesionId: lesion.idLesion,
                    zona: lesion.zona,
                    mensaje:
                        `El boxeador tiene una lesión activa en ${lesion.zona.toLowerCase()}.`
                }));
            return EntrenamientosResponseMapper.toResponse(
                entrenamientoGuardado,
                advertencias
            );
        });
    }
}
