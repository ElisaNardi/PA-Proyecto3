import { MedidaInvalidaException } from "../exceptions";

export class Medida {
    private constructor(
        private readonly medida: number
    ) {}
    
    static create(valor: number, nombre: string): Medida {
        if (!Number.isFinite(valor) || valor <= 0) throw new MedidaInvalidaException();
        return new Medida(valor);
    }

    private static validar(medida: number): void {
        if (medida <= 0) {
            throw new MedidaInvalidaException();
        }
    }

    public getMedida(): number {
        return this.medida;
    }
}
