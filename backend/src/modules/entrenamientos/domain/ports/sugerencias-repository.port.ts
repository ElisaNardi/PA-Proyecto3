import { Sugerencia } from '../entities';
import { EstadoSugerencia } from '../enums';

export const SUGERENCIAS_REPOSITORY_TOKEN = Symbol('ISugerenciasRepository');

export interface FiltroSugerencias {
    boxeadorId?: number;
    entrenadorId?: number;
    estado?: EstadoSugerencia;
}

/** Modelo de lectura: la sugerencia junto al nombre de quien la envió. */
export interface SugerenciaConBoxeador {
    sugerencia: Sugerencia;
    nombreBoxeador: string;
}

export interface ISugerenciasRepository {
    save(sugerencia: Sugerencia): Promise<Sugerencia>;
    findById(id: number): Promise<Sugerencia | null>;
    /** De la más nueva a la más antigua. */
    findByFiltro(filtro: FiltroSugerencias): Promise<SugerenciaConBoxeador[]>;
    /** Guarda la resolución solo si en la base sigue pendiente. false si otro pedido la resolvió antes. */
    resolverSiPendiente(sugerencia: Sugerencia): Promise<boolean>;
}
