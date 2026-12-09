export const OBJETIVOS_QUERY_TOKEN = Symbol('IObjetivosQuery');

export interface ObjetivoNutricional {
    pesoObjetivo: number | null;
}

export interface IObjetivosQuery {
    findByIdForBoxeador(idObjetivo: number, idBoxeador: number): Promise<ObjetivoNutricional | null>;
}