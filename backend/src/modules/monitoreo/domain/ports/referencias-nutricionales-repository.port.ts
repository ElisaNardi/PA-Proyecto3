import { ReferenciaNutricional } from '../entities';

export const REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN = Symbol('IReferenciasNutricionalesRepository');

export interface ReferenciaNutricionalConBoxeador {
    referencia: ReferenciaNutricional;
    idBoxeador: number;
    idEntrenador: number | null;
}

export interface IReferenciasNutricionalesRepository {
    findVigentesByBoxeadorId(idBoxeador: number): Promise<ReferenciaNutricional[]>;
    findPendientesByBoxeadorId(idBoxeador: number): Promise<ReferenciaNutricional[]>;
    findByIdWithBoxeador(idReferencia: number): Promise<ReferenciaNutricionalConBoxeador | null>;
    /** Bloquea la fila del boxeador (SELECT … FOR UPDATE) hasta el fin de la transacción en curso. */
    bloquearBoxeador(idBoxeador: number): Promise<void>;
    /** Aprueba la referencia solo si sigue pendiente (aprobada = false y sin fechaFin). false si ya estaba resuelta. */
    aprobarSiPendiente(idReferencia: number): Promise<boolean>;
    /** Cierra la referencia solo si sigue pendiente. false si ya estaba resuelta. */
    cerrarSiPendiente(idReferencia: number, fechaFin: Date): Promise<boolean>;
    save(referencia: ReferenciaNutricional): Promise<ReferenciaNutricional>;
}