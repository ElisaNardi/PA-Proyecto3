import { ValoresNutricionalesNegativosException } from '../exceptions';

export class CantidadNutricional {
    private constructor(private readonly cantidad: number) {}

    static crear(cantidad: number): CantidadNutricional {
        if (!Number.isFinite(cantidad) || cantidad < 0) {
            throw new ValoresNutricionalesNegativosException();
        }
        return new CantidadNutricional(cantidad);
    }

    getCantidad(): number {
        return this.cantidad;
    }
}