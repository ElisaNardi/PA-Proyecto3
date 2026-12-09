export type EstadoProgresoNutricional = 'POR_DEBAJO' | 'EN_RANGO' | 'EXCEDIDO';

export interface ProgresoNutrienteResponse {
    consumido: number;
    objetivo: number;
    porcentaje: number;
    estado: EstadoProgresoNutricional;
}

export interface ConsumoDiarioResponse {
    caloriasConsumidas: number;
    proteinasConsumidas: number;
    carbohidratosConsumidos: number;
    grasasConsumidas: number;
}

export interface EntradaConsumoResponse extends ConsumoDiarioResponse {
    idRegistroConsumo: number;
    fecha: string;
}

export interface ResumenNutricionalResponse {
    fecha: string;
    entradas: EntradaConsumoResponse[];
    consumoDiario: ConsumoDiarioResponse;
    referenciaVigente: {
        idReferenciaNutricional: number;
        caloriasDiarias: number;
        proteinas: number;
        carbohidratos: number;
        grasas: number;
        fechaPesaje: string;
    } | null;
    referenciaPendiente: {
        idReferenciaNutricional: number;
        caloriasDiarias: number;
        proteinas: number;
        carbohidratos: number;
        grasas: number;
        fechaPesaje: string;
    } | null;
    progreso: {
        calorias: ProgresoNutrienteResponse;
        proteinas: ProgresoNutrienteResponse;
        carbohidratos: ProgresoNutrienteResponse;
        grasas: ProgresoNutrienteResponse;
    } | null;
}

