import { Inject, Injectable } from '@nestjs/common';
import {type IUnitOfWork,UNIT_OF_WORK_TOKEN} from '../../../../shared/application/unit-of-work';
import {type IEntrenamientosRepository,ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientosFactory } from'../../domain/factories/entrenamientos.factory';
import type { CrearObjetivoInput } from'../../domain/inputs/crear-objetivo.input';
import { CrearObjetivoDto } from '../dtos/crear-objetivo.dto';
import { ObjetivoResponse } from '../responses/objetivo.response';
import { EntrenamientosResponseMapper } from '../mappers/entrenamientos-response.mapper';
import { AccesoEntrenamientoValidator } from '../services/acceso-entrenamiento.validator';
import { EntrenamientoNoEncontradoException } from '../exceptions/entrenamiento-no-encontrado.exception';

@Injectable()
export class DefinirObjetivoUseCase {

    constructor(

        // Repositorio para recuperar entrenamientos y guardar objetivos.
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly repo: IEntrenamientosRepository,

        // Unit of Work para ejecutar la operación dentro de una transacción.
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,

        // Validator encargado de comprobar los permisos.
        private readonly accesoValidator: AccesoEntrenamientoValidator

    ) {}

    // Recibe el ID del entrenamiento seleccionado,
    // el ID del entrenador autenticado y los datos del objetivo.
    async execute(
        entrenamientoId: number,
        entrenadorId: number,
        dto: CrearObjetivoDto
    ): Promise<ObjetivoResponse> {

        return this.uow.runInTransaction(async () => {

            // 1. Recuperar el entrenamiento existente.
            const entrenamiento = await this.repo.findById(
                entrenamientoId
            );

            // 2. Verificar que el entrenamiento exista.
            if (entrenamiento === null) {
                throw new EntrenamientoNoEncontradoException();
            }

            // 3. Comprobar que el entrenador tenga autorización
            // sobre el boxeador asociado al entrenamiento.
            await this.accesoValidator.validarEntrenador(
                entrenamiento,
                entrenadorId
            );

            // 4. Transformar el DTO en un input del dominio.
            // Si no se indicó peso, asignar null.
            const input: CrearObjetivoInput = {
                descripcion: dto.descripcion,
                pesoObjetivo: dto.pesoObjetivo ?? null
            };

            // 5. Construir el objetivo mediante la Factory.
            // La entidad y el Value Object validan sus reglas.
            const objetivo = EntrenamientosFactory.crearObjetivo(
                input
            );

            // 6. Asociar el objetivo al agregado Entrenamiento.
            entrenamiento.agregarObjetivo(objetivo);

            // 7. Persistir únicamente el nuevo objetivo.
            const objetivoGuardado = await this.repo.saveObjetivo(
                entrenamientoId,
                objetivo
            );

            // 8. Transformar el objetivo guardado en la respuesta
            // definida por el contrato de API.
            return EntrenamientosResponseMapper.toObjetivoResponse(
                objetivoGuardado
            );
        });
    }
}