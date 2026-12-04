import { RegistroConsumo } from '../entities';

export const REGISTROS_CONSUMO_REPOSITORY_TOKEN = Symbol('IRegistrosConsumoRepository');

export interface IRegistrosConsumoRepository {
    save(registro: RegistroConsumo): Promise<RegistroConsumo>;
    findByBoxeadorIdAndFecha(idBoxeador: number, fecha: string): Promise<RegistroConsumo[]>;
}