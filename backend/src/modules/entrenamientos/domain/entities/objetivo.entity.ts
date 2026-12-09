import { Medida } from '../../../../shared/domain/value-objects';
import { PesoObjetivoInvalidoException } from '../exceptions/peso-objetivo-invalido.exception';
import { DescripcionObjetivoInvalidaException } from '../exceptions/descripcion-objetivo-invalida.exception';

export class Objetivo {
    constructor(
        private readonly id: number | null,
        private descripcion: string,
        private pesoObjetivo: Medida | null
    ) {
        // Validar la descripción al construir el objetivo
        this.validarDescripcion(descripcion);
        // Eliminar espacios innecesarios
        this.descripcion = descripcion.trim();
    }
    // Método privado: protege la regla de negocio de la descripción
    private validarDescripcion(descripcion: string): void {
        if (descripcion.trim() === '') {
            throw new DescripcionObjetivoInvalidaException();
        }
    }
    // Convierte un peso numérico en un Value Object Medida
    // Si el objetivo no está relacionado con el peso, retorna null
    public static construirPeso(peso: number | null): Medida | null {
        if (peso === null) {
            return null;
        }
        // El peso debe ser finito y mayor que cero
        if (!Number.isFinite(peso) || peso <= 0) {
            throw new PesoObjetivoInvalidoException();
        }
        return Medida.create(peso, 'pesoObjetivo');
    }
    // Modificar los datos del objetivo respetando sus invariantes
    public modificar(
        descripcion: string,
        pesoObjetivo: number | null
    ): void {
        this.validarDescripcion(descripcion);
        // Validamos el nuevo peso antes de modificar los atributos
        const nuevoPeso = Objetivo.construirPeso(pesoObjetivo);
        this.descripcion = descripcion.trim();
        this.pesoObjetivo = nuevoPeso;
    }
    public getId(): number | null {
        return this.id;
    }
    public getDescripcion(): string {
        return this.descripcion;
    }
    public getPesoObjetivo(): number | null {
        return this.pesoObjetivo
            ? this.pesoObjetivo.getMedida()
            : null;
    }
}