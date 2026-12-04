import { agruparCaloriasPorDia } from "./agrupar-calorias-por-dia";

describe('agruparCaloriasPorDia', () => {
    it('devuelve un item por día, de la fecha más vieja a la más nueva', () => {
        const resultado = agruparCaloriasPorDia([
            { fecha: new Date('2026-10-26'), calorias: 2350 },
            { fecha: new Date('2026-10-24'), calorias: 2000 },
            { fecha: new Date('2026-10-25'), calorias: 2100 }
        ]);

        expect(resultado).toEqual([
            { fecha: new Date('2026-10-24'), calorias: 2000 },
            { fecha: new Date('2026-10-25'), calorias: 2100 },
            { fecha: new Date('2026-10-26'), calorias: 2350 }
        ]);
    });

    it('suma las calorías cuando un mismo día tiene varios registros', () => {
        const resultado = agruparCaloriasPorDia([
            { fecha: new Date('2026-10-24T00:00:00Z'), calorias: 800 },
            { fecha: new Date('2026-10-24T13:30:00Z'), calorias: 1200 }
        ]);

        expect(resultado).toEqual([{ fecha: new Date('2026-10-24'), calorias: 2000 }]);
    });

    it('devuelve una lista vacía si no hay registros', () => {
        expect(agruparCaloriasPorDia([])).toEqual([]);
    });
});
