import { Entrenamiento, Objetivo } from '../entities';

// Token utilizado por NestJS para inyectar el repositorio.
export const ENTRENAMIENTOS_REPOSITORY_TOKEN =
    Symbol('IEntrenamientosRepository');

export interface IEntrenamientosRepository {

    // HU-01: guardar un entrenamiento nuevo.
    save(entrenamiento: Entrenamiento): Promise<Entrenamiento>;

    // HU-02 y HU-03: recuperar un entrenamiento completo.
    // Para escritura, permite bloquear el registro durante la transacción.
    findById(
        id: number,
        bloquear?: boolean
    ): Promise<Entrenamiento | null>;

    // HU-02: crear o modificar un objetivo.
    saveObjetivo(
        entrenamientoId: number,
        objetivo: Objetivo
    ): Promise<Objetivo>;

    // HU-03: recuperar todos los entrenamientos de un boxeador.
    findByBoxeadorId(
        boxeadorId: number
    ): Promise<Entrenamiento[]>;

    // HU-04 y HU-05: encontrar el entrenamiento al que
    // pertenece una rutina determinada.
    findByRutinaId(
        rutinaId: number,
        bloquear?: boolean
    ): Promise<Entrenamiento | null>;

    // HU-04 y HU-05: persistir los cambios de un entrenamiento
    // existente, sus rutinas y sus ejercicios.
    update(
        entrenamiento: Entrenamiento
    ): Promise<Entrenamiento>;
}