import { Ejercicio } from './ejercicio.entity';
import { RutinaSinEjerciciosException } from '../exceptions/rutina-sin-ejercicios.exception';
import { DomainException } from'../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class Rutina {

    constructor(
        private readonly id: number | null,
        private readonly ejercicios: Ejercicio[]
    ) {}

    // HU-03 y HU-04: una rutina está realizada cuando todos
    // sus ejercicios fueron completados.
    public estaCompletada(): boolean {
        return this.ejercicios.length > 0 &&
            this.ejercicios.every(e => e.fueCompletado());
    }

    // Permite saber si la rutina contiene información
    // de cumplimiento que debemos conservar.
    public tieneCumplimiento(): boolean {
        return this.ejercicios.some(e => e.tieneCumplimiento());
    }

    // HU-04: marcar toda la rutina como realizada.
    // No inventamos pesos ni repeticiones efectivamente realizados.
    public completar(): void {
        if (this.ejercicios.length === 0) {
            throw new RutinaSinEjerciciosException();
        }

        for (const ejercicio of this.ejercicios) {
            if (!ejercicio.fueCompletado()) {
                ejercicio.marcarCompletado();
            }
        }
    }

    // HU-05: agregar y eliminar ejercicios en una misma operación.
    public ajustarEjercicios(
        nuevos: Ejercicio[],
        idsAEliminar: number[]
    ): void {

        const restantes = this.ejercicios.filter(
            ejercicio => {
                const id = ejercicio.getId();
                // Los ejercicios nuevos todavía no tienen ID.
                return id === null || !idsAEliminar.includes(id);
            }
        );

        const eliminados = this.ejercicios.filter(
            ejercicio => !restantes.includes(ejercicio)
        );

        // No eliminar ejercicios con datos históricos.
        if (eliminados.some(e => e.tieneCumplimiento())) {
            throw new DomainException(
                'No se puede eliminar un ejercicio con cumplimiento registrado',
                AppErrorCode.CONFLICT
            );
        }

        // Construir la colección resultante antes de modificarla.
        const resultado = [...restantes, ...nuevos];

        // La rutina debe conservar como mínimo un ejercicio.
        if (resultado.length === 0) {
            throw new RutinaSinEjerciciosException();
        }
        // Actualizar la colección después de validar la operación.
        this.ejercicios.splice(
            0,
            this.ejercicios.length,
            ...resultado
        );
    }

    public getId(): number | null {
        return this.id;
    }

    public getEjercicios(): Ejercicio[] {
        // Evitar modificaciones directas del array desde otras clases.
        return [...this.ejercicios];
    }
}
