import { type ConsumoRegistrado } from "../../domain/ports";

import { claveDelDia } from "./fechas";

// Si un día tiene varios registros de consumo, las calorías del día son la suma de todos.
// Devuelve un item por día, de la fecha más vieja a la más nueva.
export function agruparCaloriasPorDia(registros: ConsumoRegistrado[]): ConsumoRegistrado[] {
    const caloriasPorDia = new Map<string, number>();

    for (const registro of registros) {
        const dia = claveDelDia(registro.fecha);
        caloriasPorDia.set(dia, (caloriasPorDia.get(dia) ?? 0) + registro.calorias);
    }

    return [...caloriasPorDia.entries()]
        .sort(([diaA], [diaB]) => diaA.localeCompare(diaB))
        .map(([dia, calorias]) => ({ fecha: new Date(dia), calorias }));
}
