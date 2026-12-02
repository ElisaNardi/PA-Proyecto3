import { MedidaInvalidaException } from "../exceptions";

export class Medida {
    valor(valor: any): import("../enums").CategoriaPeso {
      throw new Error('Method not implemented.');
    }
    getAltura() {
        throw new Error("Method not implemented.");
    }
    private constructor(
        private readonly medida: number
    ) {}
    
    static crear(valor: number): Medida {
        return Medida.create(valor, 'medida');
    }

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

    // Construye una medida que admite el valor cero.
    // Se utiliza para registrar pesos realizados.
    public static crearNoNegativa(valor: number): Medida {
        if (!Number.isFinite(valor) || valor < 0) {
            throw new MedidaInvalidaException();
        }
        return new Medida(valor);
}
}
