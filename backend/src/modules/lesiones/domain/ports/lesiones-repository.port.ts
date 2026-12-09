import { Lesion } from "../entities";

export const LESIONES_REPOSITORY_TOKEN = Symbol('ILesionesRepository');

export interface ILesionesRepository {
    save(lesion: Lesion): Promise<Lesion>;
    // Con bloquear=true se toma un bloqueo de escritura (SELECT ... FOR UPDATE) sobre la lesión hasta el fin de la transacción.
    findById(id: number, bloquear?: boolean): Promise<Lesion | null>;
    findByBoxeadorId(boxeadorId: number): Promise<Lesion[]>;
}
