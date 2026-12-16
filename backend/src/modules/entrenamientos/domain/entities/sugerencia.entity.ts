import { EstadoSugerencia } from "../enums";
import { SugerenciaYaResueltaException } from "../exceptions";

export type ResolucionSugerencia = EstadoSugerencia.TOMADA_EN_CUENTA | EstadoSugerencia.NO_TOMADA_EN_CUENTA;

export class Sugerencia {
    constructor(
        private readonly id: number | null,
        private readonly entrenadorId: number,
        private readonly boxeadorId: number,
        private readonly texto: string,
        private estado: EstadoSugerencia,
        private readonly fechaEnvio: Date | null,
        private fechaResolucion: Date | null
    ) {}

    /** Una sugerencia se resuelve una sola vez: después no se puede cambiar la decisión. */
    public resolver(resolucion: ResolucionSugerencia, fecha: Date = new Date()): void {
        if (!this.estaPendiente()) {
            throw new SugerenciaYaResueltaException();
        }
        this.estado = resolucion;
        this.fechaResolucion = fecha;
    }

    public estaPendiente(): boolean {
        return this.estado === EstadoSugerencia.PENDIENTE;
    }

    public getId(): number | null {
        return this.id;
    }

    public getEntrenadorId(): number {
        return this.entrenadorId;
    }

    public getBoxeadorId(): number {
        return this.boxeadorId;
    }

    public getTexto(): string {
        return this.texto;
    }

    public getEstado(): EstadoSugerencia {
        return this.estado;
    }

    public getFechaEnvio(): Date | null {
        return this.fechaEnvio;
    }

    public getFechaResolucion(): Date | null {
        return this.fechaResolucion;
    }
}
