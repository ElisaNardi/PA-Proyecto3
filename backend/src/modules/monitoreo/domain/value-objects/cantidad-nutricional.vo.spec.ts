import { ValoresNutricionalesNegativosException } from '../exceptions';
import { CantidadNutricional } from './cantidad-nutricional.vo';

describe('CantidadNutricional', () => {
    it('permite cantidades en cero o positivas', () => {
        expect(CantidadNutricional.crear(0).getCantidad()).toBe(0);
        expect(CantidadNutricional.crear(123.45).getCantidad()).toBe(123.45);
    });

    it('rechaza cantidades negativas', () => {
        expect(() => CantidadNutricional.crear(-0.01)).toThrow(ValoresNutricionalesNegativosException);
    });
});