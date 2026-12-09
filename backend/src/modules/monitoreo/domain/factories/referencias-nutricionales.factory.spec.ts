import { ValoresNutricionalesNegativosException } from "../exceptions";
import { ReferenciasNutricionalesFactory } from "./referencias-nutricionales.factory";

describe('ReferenciasNutricionalesFactory', () => {
    const fecha = new Date('2026-11-09T00:00:00.000Z');
    const hoy = new Date('2026-11-01T12:00:00Z');

    beforeEach(() => {
        jest.useFakeTimers({ now: hoy });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('calcula déficit y macros cuando el objetivo es bajar de peso', () => {
        const referencia = ReferenciasNutricionalesFactory.calcular({
            objetivoId: 12,
            pesoActual: 70,
            pesoObjetivo: 65,
            fechaInicio: fecha,
            fechaPesaje: new Date('2026-12-01T00:00:00.000Z')
        });

        expect(referencia.getCaloriasDiarias()).toBe(1720);
        expect(referencia.getProteinas()).toBe(140);
        expect(referencia.getCarbohidratos()).toBe(194);
        expect(referencia.getGrasas()).toBe(48);
    });

    it('calcula superávit y mantenimiento comparando el peso objetivo', () => {
        const subir = ReferenciasNutricionalesFactory.calcular({
            objetivoId: 12,
            pesoActual: 70,
            pesoObjetivo: 75,
            fechaInicio: fecha,
            fechaPesaje: fecha
        });
        const mantener = ReferenciasNutricionalesFactory.calcular({
            objetivoId: 12,
            pesoActual: 70,
            pesoObjetivo: 70,
            fechaInicio: fecha,
            fechaPesaje: fecha
        });

        expect(subir.getCaloriasDiarias()).toBe(2520);
        expect(mantener.getCaloriasDiarias()).toBe(2170);
    });

    it('rechaza un cálculo que produce valores nutricionales negativos', () => {
        expect(() => ReferenciasNutricionalesFactory.calcular({
            objetivoId: 12,
            pesoActual: 2,
            pesoObjetivo: 1,
            fechaInicio: fecha,
            fechaPesaje: fecha
        })).toThrow(ValoresNutricionalesNegativosException);
    });
});