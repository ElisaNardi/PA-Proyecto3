import { MedidaInvalidaException } from "../exceptions";

export class Medida {
    private constructor(
        private readonly medida: number
    ) {}
    
    static crear(valor: number): Medida {
        return Medida.create(valor, 'medida');
    }

    // `_nombre` identifica la medida en quien llama; el mensaje de error es el mismo para todas.
    static create(valor: number, _nombre: string): Medida {
        if (!Number.isFinite(valor) || valor <= 0) throw new MedidaInvalidaException();
        return new Medida(valor);
    }

    /**
     * Reconstruye una medida ya persistida sin volver a validarla: lo guardado se asume cierto
     * (una fila vieja con 0 no debe romper la lectura de todo el historial).
     */
    static reconstituir(valor: number): Medida {
        return new Medida(valor);
    }

    public getMedida(): number {
        return this.medida;
    }

    // Construye una medida que admite el valor cero.
    // Se utiliza para registrar pesos realizados.
    public static crearNoNegativa(valor: number): Medida {
        if (!Number.isFinite(valor) || valor < 0) {
            throw new MedidaInvalidaException('La medida no puede ser negativa');
        }
        return new Medida(valor);
}
}
