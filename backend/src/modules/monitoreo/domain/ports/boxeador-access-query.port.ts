export const BOXEADOR_ACCESS_QUERY_TOKEN = Symbol('IBoxeadorAccessQuery');

export interface IBoxeadorAccessQuery {
    estaVinculadoAEntrenador(idBoxeador: number, idEntrenador: number): Promise<boolean>;
}