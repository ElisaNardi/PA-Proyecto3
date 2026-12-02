import { CantidadNutricional } from '../value-objects';

export class RegistroConsumo {
    constructor(
        private readonly id: number | null,
        private readonly boxeadorId: number,
        private readonly fecha: Date,
        private readonly caloriasConsumidas: CantidadNutricional,
        private readonly proteinasConsumidas: CantidadNutricional,
        private readonly carbohidratosConsumidos: CantidadNutricional,
        private readonly grasasConsumidas: CantidadNutricional
    ) {}

    public getId(): number | null {
        return this.id;
    }

    public getBoxeadorId(): number {
        return this.boxeadorId;
    }

    public getFecha(): Date {
        return this.fecha;
    }

    public getCaloriasConsumidas(): number {
        return this.caloriasConsumidas.getCantidad();
    }

    public getProteinasConsumidas(): number {
        return this.proteinasConsumidas.getCantidad();
    }

    public getCarbohidratosConsumidos(): number {
        return this.carbohidratosConsumidos.getCantidad();
    }

    public getGrasasConsumidas(): number {
        return this.grasasConsumidas.getCantidad();
    }
}
