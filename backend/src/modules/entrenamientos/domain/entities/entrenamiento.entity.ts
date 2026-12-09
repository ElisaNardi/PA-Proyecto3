import { TipoEntrenamiento } from "../enums";
import { Objetivo } from "./objetivo.entity";
import { Rutina } from "./rutina.entity";
import { EstadoEntrenamiento } from '../enums';
import { EntrenamientoSinRutinasException } from '../exceptions/entrenamiento-sin-rutinas.exception';
import { FechaPeleaRequeridaException } from '../exceptions/fecha-pelea-requerida.exception';
import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';
import { ANIOS_MAXIMOS_FECHAS } from '../constants';

export class Entrenamiento {
    constructor(
        private readonly id: number | null,
        private readonly boxeadorId: number,
        private tipo: TipoEntrenamiento, //la HU-05 permite modificar el tipo de entrenamiento
        private readonly rutinas: Rutina[],
        private readonly objetivos: Objetivo[],
        private fechaInicio: Date,
        private fechaFin: Date | null,
        private fechaPelea: Date | null,
        // Entrenador que asignó originalmente el entrenamiento.
        private readonly entrenadorId: number | null = null
    ) {}

    // Identificador del entrenador responsable de la planificación.
    public getEntrenadorId(): number | null {
        return this.entrenadorId;
    }

    public estaRealizado(): boolean {
        return this.rutinas.length > 0 && this.rutinas.every(r => r.estaCompletada());
    }

    public getId(): number | null {
        return this.id;
    }

    public getBoxeadorId(): number {
        return this.boxeadorId;
    }

    public getTipo(): TipoEntrenamiento {
        return this.tipo;
    }

    // Retornar una copia de la colección.
    // Las rutinas se agregan y eliminan mediante los métodos del dominio.
    public getRutinas(): Rutina[] {
        return [...this.rutinas];
    }

    // Devuelve una copia del array para evitar que otras clases
    // agreguen o eliminen elementos directamente
    public getObjetivos(): Objetivo[] {  
        return [...this.objetivos];
    }

    public getFechaInicio(): Date {
        return this.fechaInicio;
    }

    public getFechaFin(): Date | null {
        return this.fechaFin;
    }

    public getFechaPelea(): Date | null {
        return this.fechaPelea;
    }

    // Asocia un nuevo objetivo a la planificación del entrenamiento
    public agregarObjetivo(objetivo: Objetivo): void {
    this.objetivos.push(objetivo);
    }

    // HU-03: obtener el estado del entrenamiento.
    // El estado se calcula, no se almacena.
    public getEstado(): EstadoEntrenamiento {
        return this.estaRealizado()
            ? EstadoEntrenamiento.REALIZADO
            : EstadoEntrenamiento.PENDIENTE;
    }

    /**
     * Única definición de las reglas de fechas: se usa al crear (factory) y al ajustar.
     * No se aplica al reconstruir desde la base, que confía en lo persistido.
     * `ahora` se inyecta solo para poder probar el límite superior.
     */
    public static validarFechas(
        tipo: TipoEntrenamiento,
        fechaInicio: Date,
        fechaFin: Date | null,
        fechaPelea: Date | null,
        ahora: Date = new Date()
    ): void {
        if (
            !Number.isFinite(fechaInicio.getTime()) ||
            (fechaFin !== null && !Number.isFinite(fechaFin.getTime())) ||
            (fechaPelea !== null && !Number.isFinite(fechaPelea.getTime()))
        ) {
            throw new DomainException(
                'Las fechas del entrenamiento son inválidas',
                AppErrorCode.INVALID_INPUT
            );
        }
        // Ninguna fecha puede estar más allá del margen máximo desde hoy.
        const limite = new Date(ahora.getTime());
        limite.setUTCFullYear(limite.getUTCFullYear() + ANIOS_MAXIMOS_FECHAS);
        const fechas: [string, Date | null][] = [
            ['inicio', fechaInicio], ['fin', fechaFin], ['pelea', fechaPelea]
        ];
        for (const [nombre, fecha] of fechas) {
            if (fecha !== null && fecha > limite) {
                throw new DomainException(
                    `La fecha de ${nombre} no puede superar los ${ANIOS_MAXIMOS_FECHAS} años desde hoy`,
                    AppErrorCode.INVALID_INPUT
                );
            }
        }
        // La fecha de finalización no puede ser anterior al inicio.
        if (fechaFin !== null && fechaFin < fechaInicio) {
            throw new DomainException(
                'La fecha de fin no puede ser anterior a la de inicio',
                AppErrorCode.INVALID_INPUT
            );
        }
        // Un entrenamiento pre-pelea siempre debe tener fecha de pelea.
        if (tipo === TipoEntrenamiento.PRE_PELEA && fechaPelea === null) {
            throw new FechaPeleaRequeridaException();
        }
        // La preparación pre-pelea no puede finalizar después de la pelea
        // (incluye que la pelea no sea anterior al inicio).
        if (
            tipo === TipoEntrenamiento.PRE_PELEA &&
            fechaPelea !== null &&
            fechaPelea < (fechaFin ?? fechaInicio)
        ) {
            throw new DomainException(
                'La fecha de pelea no puede ser anterior a la preparación',
                AppErrorCode.INVALID_INPUT
            );
        }
    }

    // HU-05: modificar el tipo y las fechas del entrenamiento.
    public ajustar(
        tipo: TipoEntrenamiento,
        fechaInicio: Date,
        fechaFin: Date | null,
        fechaPelea: Date | null
    ): void {
        // Validar las fechas antes de modificar el objeto (mismas reglas que al crear).
        Entrenamiento.validarFechas(tipo, fechaInicio, fechaFin, fechaPelea);
        // Modificar los atributos únicamente después de validar todo.
        this.tipo = tipo;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.fechaPelea = fechaPelea;
    }


    // HU-05: agregar una rutina nueva al entrenamiento.
    public agregarRutina(rutina: Rutina): void {
        this.rutinas.push(rutina);
    }

    // HU-05: quitar una rutina conservando la invariante del agregado.
    public quitarRutina(rutina: Rutina): void {
        const posicion = this.rutinas.indexOf(rutina);
        // Comprobar que la rutina pertenezca al entrenamiento.
        if (posicion === -1) {
            throw new DomainException(
                'La rutina no pertenece al entrenamiento',
                AppErrorCode.INVALID_INPUT
            );
        }
        // No se puede eliminar la última rutina.
        if (this.rutinas.length === 1) {
            throw new EntrenamientoSinRutinasException();
        }
        // Evitar perder información de cumplimiento ya registrada.
        if (rutina.tieneCumplimiento()) {
            throw new DomainException(
                'No se puede eliminar una rutina con cumplimiento registrado',
                AppErrorCode.CONFLICT
            );
        }
        this.rutinas.splice(posicion, 1);
    }
}
