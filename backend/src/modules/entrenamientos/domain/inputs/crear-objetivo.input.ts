// Datos que necesita el dominio para construir un objetivo
// No contiene información HTTP ni decoradores de NestJS

export interface CrearObjetivoInput {
    descripcion: string;
    // Puede existir un objetivo que no esté relacionado con el peso
    pesoObjetivo: number | null;
}