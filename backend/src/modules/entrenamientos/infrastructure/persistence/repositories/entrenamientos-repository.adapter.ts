// REPOSITORY ADAPTER
// Implementa las operaciones de persistencia declaradas en el Port.
// Utiliza EntityManager de TypeORM mediante GestorEntityManager.
// Su responsabilidad es guardar, recuperar y actualizar los objetos
// del dominio en la base de datos PostgreSQL.

import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';

// Mecanismo compartido para acceder a la base de datos
// y gestionar las transacciones.
import { GestorEntityManager } from
    '../../../../../shared/infrastructure/unit-of-work';

// Contrato que debe implementar nuestro repositorio.
import { IEntrenamientosRepository } from
    '../../../domain/ports/entrenamientos-repository.port';

// Entidades del dominio.
import { Entrenamiento, Rutina, Objetivo } from
    '../../../domain/entities';

// Entidades de persistencia de TypeORM.
import {
    EntrenamientoOrmEntity,
    RutinaOrmEntity,
    EjercicioOrmEntity,
    ObjetivoOrmEntity
} from '../entities';

// Mapper: transforma entidades de dominio en entidades ORM
// y entidades ORM en entidades de dominio.
import { EntrenamientosOrmMapper } from
    '../mappers/entrenamientos-orm.mapper';

// Excepciones de aplicación.
import { ObjetivoNoEncontradoException } from
    '../../../application/exceptions/objetivo-no-encontrado.exception';

import { EntrenamientoNoEncontradoException } from
    '../../../application/exceptions/entrenamiento-no-encontrado.exception';

// Agrupa filas por la clave de su padre, conservando el orden.
function agruparPor<T>(filas: T[], clave: (fila: T) => number): Map<number, T[]> {
    const grupos = new Map<number, T[]>();
    for (const fila of filas) {
        const grupo = grupos.get(clave(fila));
        if (grupo) grupo.push(fila);
        else grupos.set(clave(fila), [fila]);
    }
    return grupos;
}

@Injectable()
export class EntrenamientosRepository
    implements IEntrenamientosRepository {

    constructor(
        // NestJS inyecta el gestor que permite acceder
        // al EntityManager de TypeORM.
        private readonly gestor: GestorEntityManager
    ) {}


    // =========================================================
    // HU-01: ASIGNAR ENTRENAMIENTO
    // Guardar un entrenamiento nuevo con sus rutinas y ejercicios.
    // =========================================================

    async save(
        entrenamiento: Entrenamiento
    ): Promise<Entrenamiento> {

        // Este método solamente admite entrenamientos nuevos.
        // Los entrenamientos existentes se modifican con update().
        if (entrenamiento.getId() !== null) {
            throw new Error(
                'Para modificar un entrenamiento existente debe utilizarse update()'
            );
        }

        // Ejecutar todas las operaciones dentro de una transacción.
        // Si alguna falla, se revierten los cambios realizados.
        return this.gestor.runInTransaction(async () => {

            const manager = this.gestor.actual;

            // 1. Transformar el entrenamiento del dominio a ORM
            // y guardarlo en la base de datos.
            // Necesitamos su ID para asociar las rutinas.
            const entrenamientoGuardado = await manager.save(
                EntrenamientosOrmMapper.entrenamientoToOrm(
                    entrenamiento
                )
            );

            // Array donde almacenaremos las rutinas reconstruidas.
            const rutinasGuardadas: Rutina[] = [];

            // 2. Recorrer las rutinas del entrenamiento.
            for (const rutina of entrenamiento.getRutinas()) {

                // Guardar la rutina asociándola al ID del entrenamiento.
                const rutinaGuardada = await manager.save(
                    EntrenamientosOrmMapper.rutinaToOrm(
                        entrenamientoGuardado.id
                    )
                );

                // 3. Transformar los ejercicios del dominio a ORM.
                // Cada ejercicio recibe el ID de su rutina.
                const ejerciciosOrm = rutina.getEjercicios().map(
                    ejercicio =>
                        EntrenamientosOrmMapper.ejercicioToOrm(
                            ejercicio,
                            rutinaGuardada.id
                        )
                );

                // Guardar todos los ejercicios de la rutina.
                const ejerciciosGuardados =
                    await manager.save(ejerciciosOrm);

                // 4. Reconstruir la rutina del dominio con los IDs
                // generados por la base de datos.
                const rutinaDominio =
                    EntrenamientosOrmMapper.rutinaToDomain(
                        rutinaGuardada,
                        ejerciciosGuardados
                    );

                // Incorporar la rutina reconstruida al array.
                rutinasGuardadas.push(rutinaDominio);
            }

            const objetivosOrm = entrenamiento.getObjetivos().map(objetivo =>
                EntrenamientosOrmMapper.objetivoToOrm(objetivo, entrenamientoGuardado.id)
            );
            const objetivosGuardados = objetivosOrm.length > 0 ? await manager.save(objetivosOrm) : [];

            return EntrenamientosOrmMapper.toDomain(
                entrenamientoGuardado,
                rutinasGuardadas,
                objetivosGuardados.map(objetivo => EntrenamientosOrmMapper.objetivoToDomain(objetivo))
            );
        });
    }


    // =========================================================
    // HU-02, HU-03, HU-04 Y HU-05
    // Buscar un entrenamiento completo mediante su ID.
    // =========================================================

    async findById(
        id: number,
        bloquear = false
    ): Promise<Entrenamiento | null> {

        const manager = this.gestor.actual;

        // 1. Buscar el entrenamiento en PostgreSQL.
        // Si bloquear es true, se aplica un bloqueo de escritura.
        // Esto evita modificaciones simultáneas durante una transacción.
        const entrenamientoOrm = await manager.findOne(
            EntrenamientoOrmEntity,
            {
                where: { id },

                ...(bloquear
                    ? {
                        lock: {
                            mode: 'pessimistic_write' as const
                        }
                    }
                    : {})
            }
        );

        // Si el entrenamiento no existe, retornar null.
        if (entrenamientoOrm === null) {
            return null;
        }

        // 2. Buscar todas las rutinas asociadas al entrenamiento.
        const rutinasOrm = await manager.find(
            RutinaOrmEntity,
            {
                where: {
                    entrenamientoId: id
                },
                order: {
                    id: 'ASC'
                }
            }
        );

        // Obtener los IDs de las rutinas encontradas.
        const idsRutinas = rutinasOrm.map(
            rutina => rutina.id
        );

        // 3. Buscar todos los ejercicios asociados a las rutinas.
        // In() permite buscar varios identificadores en una consulta.
        // Si no existen rutinas, no es necesario consultar ejercicios.
        const ejerciciosOrm = idsRutinas.length === 0
            ? []
            : await manager.find(
                EjercicioOrmEntity,
                {
                    where: {
                        rutinaId: In(idsRutinas)
                    },
                    order: {
                        id: 'ASC'
                    }
                }
            );

        // 4. Reconstruir las rutinas del dominio.
        // Asociar a cada rutina únicamente sus propios ejercicios.
        const rutinas = rutinasOrm.map(rutinaOrm => {

            const ejerciciosDeRutina = ejerciciosOrm.filter(
                ejercicio => ejercicio.rutinaId === rutinaOrm.id
            );

            return EntrenamientosOrmMapper.rutinaToDomain(
                rutinaOrm,
                ejerciciosDeRutina
            );
        });

        // 5. Buscar los objetivos asociados al entrenamiento.
        const objetivosOrm = await manager.find(
            ObjetivoOrmEntity,
            {
                where: {
                    entrenamientoId: id
                },
                order: {
                    id: 'ASC'
                }
            }
        );

        // Transformar los objetivos ORM en entidades del dominio.
        const objetivos = objetivosOrm.map(
            objetivo =>
                EntrenamientosOrmMapper.objetivoToDomain(objetivo)
        );

        // 6. Reconstruir el agregado Entrenamiento completo,
        // incluyendo sus rutinas, ejercicios y objetivos.
        return EntrenamientosOrmMapper.toDomain(
            entrenamientoOrm,
            rutinas,
            objetivos
        );
    }


    // =========================================================
    // HU-02: DEFINIR Y MODIFICAR OBJETIVOS
    // Guardar un objetivo asociado a un entrenamiento existente.
    // =========================================================

    async saveObjetivo(
        entrenamientoId: number,
        objetivo: Objetivo
    ): Promise<Objetivo> {

        return this.gestor.runInTransaction(async () => {

            const manager = this.gestor.actual;

            // Transformar el objetivo del dominio a una entidad ORM.
            const objetivoOrm =
                EntrenamientosOrmMapper.objetivoToOrm(
                    objetivo,
                    entrenamientoId
                );

            const objetivoId = objetivo.getId();

            // 1. CREACIÓN:
            // Si el objetivo no tiene ID, debemos insertar uno nuevo.
            if (objetivoId === null) {

                const objetivoGuardado =
                    await manager.save(objetivoOrm);

                // Reconstruir el objetivo con su ID generado.
                return EntrenamientosOrmMapper.objetivoToDomain(
                    objetivoGuardado
                );
            }

            // 2. MODIFICACIÓN:
            // Actualizar únicamente el objetivo que coincida
            // con su ID y con el entrenamiento correspondiente.
            const resultado = await manager.update(
                ObjetivoOrmEntity,
                {
                    id: objetivoId,
                    entrenamientoId
                },
                {
                    descripcion: objetivoOrm.descripcion,
                    pesoObjetivo: objetivoOrm.pesoObjetivo
                }
            );

            // Si no se modificó ningún registro, significa que
            // el objetivo no existe o pertenece a otro entrenamiento.
            if (resultado.affected !== 1) {
                throw new ObjetivoNoEncontradoException();
            }

            // 3. Recuperar el objetivo después de actualizarlo.
            const objetivoGuardado = await manager.findOneBy(
                ObjetivoOrmEntity,
                {
                    id: objetivoId,
                    entrenamientoId
                }
            );

            if (objetivoGuardado === null) {
                throw new ObjetivoNoEncontradoException();
            }

            // 4. Retornar el objetivo actualizado como entidad de dominio.
            return EntrenamientosOrmMapper.objetivoToDomain(
                objetivoGuardado
            );
        });
    }


    // =========================================================
    // HU-03: CONSULTAR MIS ENTRENAMIENTOS
    // Recuperar todos los entrenamientos de un boxeador.
    // =========================================================

    async findByBoxeadorId(
        boxeadorId: number
    ): Promise<Entrenamiento[]> {

        const manager = this.gestor.actual;

        // 1. Buscar todos los entrenamientos asociados al boxeador.
        // Ordenarlos desde los más recientes a los más antiguos.
        const registros = await manager.find(
            EntrenamientoOrmEntity,
            {
                where: {
                    boxeadorId
                },
                order: {
                    fechaInicio: 'DESC',
                    id: 'DESC'
                }
            }
        );

        // Si el boxeador no tiene entrenamientos, devuelve [].
        if (registros.length === 0) {
            return [];
        }

        // 2. Traer rutinas, ejercicios y objetivos de todos los entrenamientos
        // juntos: son siempre 4 consultas, sin importar cuántos haya.
        const entrenamientoId = In(registros.map(registro => registro.id));
        const rutinasOrm = await manager.find(
            RutinaOrmEntity,
            { where: { entrenamientoId }, order: { id: 'ASC' } }
        );
        const ejerciciosOrm = rutinasOrm.length === 0
            ? []
            : await manager.find(
                EjercicioOrmEntity,
                {
                    where: { rutinaId: In(rutinasOrm.map(rutina => rutina.id)) },
                    order: { id: 'ASC' }
                }
            );
        const objetivosOrm = await manager.find(
            ObjetivoOrmEntity,
            { where: { entrenamientoId }, order: { id: 'ASC' } }
        );

        // 3. Agrupar los hijos por su padre y reconstruir cada agregado.
        const ejerciciosPorRutina = agruparPor(
            ejerciciosOrm, ejercicio => ejercicio.rutinaId
        );
        const rutinasPorEntrenamiento = agruparPor(
            rutinasOrm, rutina => rutina.entrenamientoId
        );
        const objetivosPorEntrenamiento = agruparPor(
            objetivosOrm, objetivo => objetivo.entrenamientoId
        );

        return registros.map(registro =>
            EntrenamientosOrmMapper.toDomain(
                registro,
                (rutinasPorEntrenamiento.get(registro.id) ?? []).map(rutina =>
                    EntrenamientosOrmMapper.rutinaToDomain(
                        rutina,
                        ejerciciosPorRutina.get(rutina.id) ?? []
                    )
                ),
                (objetivosPorEntrenamiento.get(registro.id) ?? []).map(objetivo =>
                    EntrenamientosOrmMapper.objetivoToDomain(objetivo)
                )
            )
        );
    }


    // =========================================================
    // HU-04 Y HU-05
    // Buscar el entrenamiento al que pertenece una rutina.
    // =========================================================

    async findByRutinaId(
        rutinaId: number,
        bloquear = false
    ): Promise<Entrenamiento | null> {

        const manager = this.gestor.actual;

        // 1. Buscar la rutina mediante su identificador.
        const rutina = await manager.findOneBy(
            RutinaOrmEntity,
            {
                id: rutinaId
            }
        );

        // Si la rutina no existe, retornar null.
        if (rutina === null) {
            return null;
        }

        // 2. Utilizar la clave foránea de la rutina para recuperar
        // el entrenamiento al que pertenece.
        const entrenamiento = await this.findById(
            rutina.entrenamientoId,
            bloquear
        );

        // 3. Comprobar que el entrenamiento exista y que la rutina
        // siga formando parte del mismo.
        if (
            entrenamiento === null ||
            !entrenamiento.getRutinas().some(
                r => r.getId() === rutinaId
            )
        ) {
            return null;
        }

        // 4. Retornar el entrenamiento completo.
        return entrenamiento;
    }


    // =========================================================
    // HU-04: REGISTRAR CUMPLIMIENTO
    // HU-05: AJUSTAR ENTRENAMIENTO
    //
    // Actualizar un entrenamiento existente, incluyendo:
    // - Fechas y tipo de entrenamiento.
    // - Rutinas nuevas o eliminadas.
    // - Ejercicios nuevos, modificados o eliminados.
    // - Datos de cumplimiento registrados por el boxeador.
    //
    // Los objetivos existentes no se modifican ni se eliminan.
    // =========================================================

    async update(
        entrenamiento: Entrenamiento
    ): Promise<Entrenamiento> {

        const entrenamientoId = entrenamiento.getId();

        // Para actualizar un entrenamiento debe existir previamente
        // en la base de datos y, por lo tanto, tener un ID.
        if (entrenamientoId === null) {
            throw new Error(
                'No se puede actualizar un entrenamiento sin ID'
            );
        }

        // Ejecutar toda la actualización dentro de una transacción.
        return this.gestor.runInTransaction(async () => {

            const manager = this.gestor.actual;

            // -------------------------------------------------
            // 1. BUSCAR EL ENTRENAMIENTO EXISTENTE
            // -------------------------------------------------

            // Bloquear el registro para evitar que otro proceso
            // lo modifique simultáneamente.
            const existente = await manager.findOne(
                EntrenamientoOrmEntity,
                {
                    where: {
                        id: entrenamientoId
                    },
                    lock: {
                        mode: 'pessimistic_write'
                    }
                }
            );

            if (existente === null) {
                throw new EntrenamientoNoEncontradoException();
            }


            // -------------------------------------------------
            // 2. ACTUALIZAR LOS DATOS GENERALES
            // -------------------------------------------------

            // Actualizar únicamente los atributos modificables.
            // No cambiar el boxeador ni el entrenador responsable.
            await manager.update(
                EntrenamientoOrmEntity,
                {
                    id: entrenamientoId
                },
                {
                    tipo: entrenamiento.getTipo(),
                    fechaInicio: entrenamiento.getFechaInicio(),
                    fechaFin: entrenamiento.getFechaFin(),
                    fechaPelea: entrenamiento.getFechaPelea()
                }
            );


            // -------------------------------------------------
            // 3. RECUPERAR LAS RUTINAS EXISTENTES
            // -------------------------------------------------

            const rutinasAnteriores = await manager.findBy(
                RutinaOrmEntity,
                {
                    entrenamientoId
                }
            );

            // Set: colección que almacena identificadores únicos.
            // Permite determinar qué rutinas deben conservarse.
            const idsRutinasConservadas = new Set<number>();


            // -------------------------------------------------
            // 4. GUARDAR LAS RUTINAS ACTUALES DEL DOMINIO
            // -------------------------------------------------

            for (const rutina of entrenamiento.getRutinas()) {

                let rutinaId = rutina.getId();

                // Si la rutina no tiene ID, es una rutina nueva.
                if (rutinaId === null) {

                    const nuevaRutina = await manager.save(
                        EntrenamientosOrmMapper.rutinaToOrm(
                            entrenamientoId
                        )
                    );

                    // Obtener el ID generado por PostgreSQL.
                    rutinaId = nuevaRutina.id;

                } else {

                    // Si la rutina ya existe, verificar que
                    // pertenezca al entrenamiento que modificamos.
                    const pertenece = rutinasAnteriores.some(
                        r => r.id === rutinaId
                    );

                    if (!pertenece) {
                        throw new Error(
                            'La rutina no pertenece al entrenamiento'
                        );
                    }
                }

                // Registrar el ID de la rutina que se conservará.
                idsRutinasConservadas.add(rutinaId);


                // ---------------------------------------------
                // 5. RECUPERAR LOS EJERCICIOS EXISTENTES
                // ---------------------------------------------

                const ejerciciosAnteriores = await manager.findBy(
                    EjercicioOrmEntity,
                    {
                        rutinaId
                    }
                );

                // Registrar los ejercicios que deberán conservarse.
                const idsEjerciciosConservados = new Set<number>();


                // ---------------------------------------------
                // 6. GUARDAR EJERCICIOS NUEVOS O MODIFICADOS
                // ---------------------------------------------

                for (const ejercicio of rutina.getEjercicios()) {

                    const ejercicioId = ejercicio.getId();

                    // Si el ejercicio ya existe, comprobar que
                    // pertenezca a la rutina correspondiente.
                    if (
                        ejercicioId !== null &&
                        !ejerciciosAnteriores.some(
                            e => e.id === ejercicioId
                        )
                    ) {
                        throw new Error(
                            'El ejercicio no pertenece a la rutina'
                        );
                    }

                    // Transformar el ejercicio del dominio a ORM.
                    // El Mapper conserva la planificación y los
                    // datos reales de cumplimiento.
                    const ejercicioOrm =
                        EntrenamientosOrmMapper.ejercicioToOrm(
                            ejercicio,
                            rutinaId
                        );

                    // TypeORM inserta el ejercicio si es nuevo
                    // o lo actualiza si ya existe.
                    const ejercicioGuardado =
                        await manager.save(ejercicioOrm);

                    // Registrar su ID para conservarlo.
                    idsEjerciciosConservados.add(
                        ejercicioGuardado.id
                    );
                }


                // ---------------------------------------------
                // 7. ELIMINAR EJERCICIOS QUITADOS DE LA RUTINA
                // ---------------------------------------------

                for (const anterior of ejerciciosAnteriores) {

                    // Si el ejercicio existía en la base de datos,
                    // pero ya no pertenece al dominio, eliminarlo.
                    if (
                        !idsEjerciciosConservados.has(anterior.id)
                    ) {

                        // Protección adicional: no eliminar registros
                        // que contengan información de cumplimiento.
                        if (
                            anterior.completado ||
                            anterior.pesoRealizado !== null ||
                            anterior.repeticionesRealizadas !== null ||
                            anterior.segundosRealizados !== null
                        ) {
                            throw new Error(
                                'No se puede eliminar un ejercicio con cumplimiento registrado'
                            );
                        }

                        await manager.delete(
                            EjercicioOrmEntity,
                            {
                                id: anterior.id,
                                rutinaId
                            }
                        );
                    }
                }
            }


            // -------------------------------------------------
            // 8. ELIMINAR RUTINAS QUITADAS DEL ENTRENAMIENTO
            // -------------------------------------------------

            for (const anterior of rutinasAnteriores) {

                // Si la rutina ya no pertenece al agregado,
                // debemos eliminarla de la base de datos.
                if (
                    !idsRutinasConservadas.has(anterior.id)
                ) {

                    // Recuperar sus ejercicios antes de eliminarlos.
                    const ejercicios = await manager.findBy(
                        EjercicioOrmEntity,
                        {
                            rutinaId: anterior.id
                        }
                    );

                    // Verificación adicional para conservar
                    // los datos históricos de cumplimiento.
                    const tieneCumplimiento = ejercicios.some(
                        ejercicio =>
                            ejercicio.completado ||
                            ejercicio.pesoRealizado !== null ||
                            ejercicio.repeticionesRealizadas !== null ||
                            ejercicio.segundosRealizados !== null
                    );

                    if (tieneCumplimiento) {
                        throw new Error(
                            'No se puede eliminar una rutina con cumplimiento registrado'
                        );
                    }

                    // Primero eliminar los ejercicios asociados,
                    // porque tienen una clave foránea hacia la rutina.
                    await manager.delete(
                        EjercicioOrmEntity,
                        {
                            rutinaId: anterior.id
                        }
                    );

                    // Después eliminar la rutina.
                    await manager.delete(
                        RutinaOrmEntity,
                        {
                            id: anterior.id,
                            entrenamientoId
                        }
                    );
                }
            }


            // -------------------------------------------------
            // 9. RECUPERAR EL ENTRENAMIENTO ACTUALIZADO
            // -------------------------------------------------

            // Reutilizar findById() para reconstruir el agregado
            // con los cambios y los nuevos IDs generados.
            // También recupera los objetivos que ya existían.
            const entrenamientoActualizado = await this.findById(
                entrenamientoId
            );

            if (entrenamientoActualizado === null) {
                throw new EntrenamientoNoEncontradoException();
            }

            // Retornar el entrenamiento actualizado al caso de uso.
            return entrenamientoActualizado;
        });
    }
}
