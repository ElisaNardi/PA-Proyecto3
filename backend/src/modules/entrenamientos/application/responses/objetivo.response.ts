// Define la estructura de los datos que devolvemos
// al frontend, según el contrato de API.

export interface ObjetivoResponse {
    idObjetivo: number;
    descripcion: string;
    // Puede ser null si la meta no está relacionada con el peso.
    pesoObjetivo: number | null;
}