import { ValorNegativoException } from "../../../../shared/domain/exceptions";
import { Medida } from "../../../../shared/domain/value-objects";
import { CumplimientoInvalidoException } from "../exceptions";
import { CompletarEjercicioInput } from "../inputs";
import type { CrearEjercicioInput } from '../inputs/crear-ejercicio.input';
import { EjercicioSinMedidaValidaException } from '../exceptions/ejercicio-sin-medida-valida.exception';
import { DomainException } from'../../../../shared/domain/exceptions';

import { AppErrorCode } from '../../../../shared/exceptions';
export class Ejercicio {
    constructor(
        private readonly id: number | null,
        private nombre: string,
        private descripcion: string,
        private repeticiones: number | null,
        private duracionSegundos: number | null,
        private series: number,
        private peso: Medida | null,
        private completado: boolean,
        private pesoRealizado: Medida | null,
        private repeticionesRealizadas: number | null,
        private segundosRealizados: number | null
    ) {}
    
    public esPorTiempo(): boolean {
        return this.duracionSegundos !== null;
    }

    public fueCompletado(): boolean {
        return this.completado;
    }

    public getId(): number | null {
        return this.id;
    }

    public getNombre(): string {
        return this.nombre;
    }

    public getDescripcion(): string {
        return this.descripcion;
    }

    public getRepeticiones(): number | null {
        return this.repeticiones;
    }

    public getDuracionSegundos(): number | null {
        return this.duracionSegundos;
    }

    public getSeries(): number {
        return this.series;
    }

    public getPeso(): number | null {
        return this.peso ? this.peso.getMedida() : null;
    }

    public getPesoRealizado(): number | null {
        return this.pesoRealizado ? this.pesoRealizado.getMedida() : null;
    }

    public getRepeticionesRealizadas(): number | null {
        return this.repeticionesRealizadas;
    }

    public getSegundosRealizados(): number | null {
        return this.segundosRealizados;
    }

    // HU-04: registrar lo que el boxeador realizó efectivamente.
    public completar(resultado: CompletarEjercicioInput): void {
        // Si no se informó alguno de los valores, conservar null.
        const {
            pesoRealizado = null,
            repeticionesRealizadas = null,
            segundosRealizados = null
        } = resultado;
        // Comprobar que la información sea compatible
        // con la forma de ejecución del ejercicio.
        if (
            this.esPorTiempo()
                ? repeticionesRealizadas !== null
                : segundosRealizados !== null
        ) {
            throw new CumplimientoInvalidoException();
        }
        // Validar que repeticiones y segundos sean enteros no negativos.
        for (const valor of [
            repeticionesRealizadas,
            segundosRealizados
        ]) {
            if (
                valor !== null &&
                (!Number.isInteger(valor) || valor < 0)
            ) {
                throw new ValorNegativoException();
            }
        }
        // Validar el peso antes de modificar el estado del objeto.
        if (
            pesoRealizado !== null &&
            (!Number.isFinite(pesoRealizado) || pesoRealizado < 0)
        ) {
            throw new ValorNegativoException();
        }
        const peso = pesoRealizado === null
            ? null
            : Medida.crearNoNegativa(pesoRealizado);
        // Registrar el cumplimiento después de validar todos los datos.
        this.completado = true;
        this.pesoRealizado = peso;
        this.repeticionesRealizadas = repeticionesRealizadas;
        this.segundosRealizados = segundosRealizados;
    }

    // HU-04: marcar el ejercicio realizado sin inventar valores reales.
    // Se utiliza cuando el boxeador completa una rutina entera.
    public marcarCompletado(): void {

        this.completado = true;
    }

    // Indica si existe información de cumplimiento.
    public tieneCumplimiento(): boolean {

        return this.completado ||
            this.pesoRealizado !== null ||
            this.repeticionesRealizadas !== null ||
            this.segundosRealizados !== null;
    }

    // HU-05: modificar los parámetros planificados del ejercicio.
    public modificarPlanificacion(d: CrearEjercicioInput): void {
        const tieneRepeticiones = d.repeticiones !== null;
        const tieneDuracion = d.duracionSegundos !== null;
        // Debe tener exactamente una forma de ejecución.
        if (tieneRepeticiones === tieneDuracion) {
            throw new EjercicioSinMedidaValidaException();
        }
        if (
            d.nombre.trim() === '' ||
            d.descripcion.trim() === '' ||
            !Number.isInteger(d.series) ||
            d.series <= 0 ||
            (d.repeticiones !== null &&
                (!Number.isInteger(d.repeticiones) || d.repeticiones <= 0)) ||
            (d.duracionSegundos !== null &&
                (!Number.isInteger(d.duracionSegundos) ||
                    d.duracionSegundos <= 0))
        ) {
            throw new DomainException(
                'Los parámetros del ejercicio son inválidos',
                AppErrorCode.INVALID_INPUT
            );
        }
        // No cambiar la modalidad de un ejercicio que ya posee
        // cumplimiento, porque sus datos históricos serían incompatibles.
        if (
            this.tieneCumplimiento() &&
            this.esPorTiempo() !== tieneDuracion
        ) {
            throw new DomainException(
                'No se puede cambiar la modalidad de un ejercicio con cumplimiento',
                AppErrorCode.CONFLICT
            );
        }
        // Convertir el peso planificado a un Value Object.
        const peso = d.peso === null
            ? null
            : Medida.create(d.peso, 'peso');
        // Modificar únicamente los parámetros planificados.
        this.nombre = d.nombre.trim();
        this.descripcion = d.descripcion.trim();
        this.series = d.series;
        this.repeticiones = d.repeticiones;
        this.duracionSegundos = d.duracionSegundos;
        this.peso = peso;
    }
}
