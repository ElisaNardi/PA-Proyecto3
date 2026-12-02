import { CantidadNutricional } from '../value-objects';

export class ReferenciaNutricional {
    constructor(
        private readonly id: number | null,
        private objetivoId: number,
        private caloriasDiarias: CantidadNutricional,
        private proteinas: CantidadNutricional,
        private carbohidratos: CantidadNutricional,
        private grasas: CantidadNutricional,
        private fechaInicio: Date,
        private fechaFin: Date | null,
        private readonly fechaPesaje: Date,
        private aprobada: boolean
    ) {}

    public getId(): number | null {
        return this.id;
    }

    public getObjetivoId(): number {
        return this.objetivoId;
    }

    public getCaloriasDiarias(): number {
        return this.caloriasDiarias.getCantidad();
    }

    public getProteinas(): number {
        return this.proteinas.getCantidad();
    }

    public getCarbohidratos(): number {
        return this.carbohidratos.getCantidad();
    }

    public getGrasas(): number {
        return this.grasas.getCantidad();
    }

    public getFechaInicio(): Date {
        return this.fechaInicio;
    }

    public getFechaFin(): Date | null {
        return this.fechaFin;
    }

    public getFechaPesaje(): Date {
        return this.fechaPesaje;
    }

    public estaAprobada(): boolean {
        return this.aprobada;
    }

    public aprobar(): void {
        this.aprobada = true;
    }

    public cerrarVigencia(fechaFin: Date): void {
        this.fechaFin = fechaFin;
    }
}
