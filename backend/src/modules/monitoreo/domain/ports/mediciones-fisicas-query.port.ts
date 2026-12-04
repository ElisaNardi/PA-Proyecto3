export const MEDICIONES_FISICAS_QUERY_TOKEN = Symbol('IMedicionesFisicasQuery');

export interface IMedicionesFisicasQuery {
    findUltimoPeso(idBoxeador: number): Promise<number | null>;
}