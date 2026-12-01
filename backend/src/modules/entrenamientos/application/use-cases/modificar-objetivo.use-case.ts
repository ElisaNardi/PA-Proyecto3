import { Inject, Injectable } from '@nestjs/common';
import {type IUnitOfWork,UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { ModificarObjetivoDto } from'../dtos/modificar-objetivo.dto';
import { ObjetivoResponse } from '../responses/objetivo.response';
import { EntrenamientosResponseMapper } from'../mappers/entrenamientos-response.mapper';
import { AccesoEntrenamientoValidator } from'../services/acceso-entrenamiento.validator';
import { EntrenamientoNoEncontradoException } from'../exceptions/entrenamiento-no-encontrado.exception';
import { ObjetivoNoEncontradoException } from'../exceptions/objetivo-no-encontrado.exception';

@Injectable()
export class ModificarObjetivoUseCase {
    constructor(
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,
        private readonly accesoValidator: AccesoEntrenamientoValidator
    ) {}

    async execute(
        entrenamientoId: number,
        objetivoId: number,
        entrenadorId: number,
        dto: ModificarObjetivoDto
    ): Promise<ObjetivoResponse> {

        return this.uow.runInTransaction(async () => {
            // 1. Recuperar el entrenamiento.
            const entrenamiento = await this.repo.findById(
                entrenamientoId
            );
            if (entrenamiento === null) {
                throw new EntrenamientoNoEncontradoException();
            }
            // 2. Verificar que el entrenador tenga permiso.
            await this.accesoValidator.validarEntrenador(
                entrenamiento,
                entrenadorId
            );
            // 3. Buscar el objetivo dentro de los objetivos
            // asociados al entrenamiento.
            const objetivo = entrenamiento.getObjetivos().find(
                o => o.getId() === objetivoId
            );
            // find() devuelve undefined cuando no encuentra un elemento.
            if (objetivo === undefined) {
                throw new ObjetivoNoEncontradoException();
            }
            // 4. Si no se indicó una nueva descripción,
            // conservar la descripción anterior.
            const descripcion =
                dto.descripcion ?? objetivo.getDescripcion();

            // 5. Si el peso es undefined, conservar el anterior.
            // Si es null, eliminar el peso objetivo.
            const pesoObjetivo =
                dto.pesoObjetivo === undefined
                    ? objetivo.getPesoObjetivo()
                    : dto.pesoObjetivo;
            // 6. Modificar el objeto del dominio.
            // La entidad se encarga de validar los nuevos valores.
            objetivo.modificar(
                descripcion,
                pesoObjetivo
            );
            // 7. Persistir los cambios.
            const objetivoGuardado = await this.repo.saveObjetivo(
                entrenamientoId,
                objetivo
            );
            // 8. Devolver el objetivo actualizado.
            return EntrenamientosResponseMapper.toObjetivoResponse(
                objetivoGuardado
            );
        });
    }
}