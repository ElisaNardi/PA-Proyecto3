import { Inject, Injectable } from "@nestjs/common";

import { ZONA_HORARIA_TOKEN } from "../../../../shared/application/config";
import { hoyEnZona } from "../../../../shared/domain/services/dia-calendario";

import {
    type IMedicionesLector, MEDICIONES_LECTOR_TOKEN,
    type IConsumosLector, CONSUMOS_LECTOR_TOKEN,
    type IEntrenamientosLector, ENTRENAMIENTOS_LECTOR_TOKEN
} from "../../domain/ports";

import { ObtenerEvolucionQueryDto } from "../dtos";
import { PeriodoInvalidoException } from "../exceptions";

export interface PeriodoEvolucion {
    desde: Date;
    hasta: Date;
}

const aDia = (fecha: Date): string => fecha.toISOString().slice(0, 10);
const desdeDia = (dia: string): Date => new Date(`${dia}T00:00:00.000Z`);

/**
 * Período de una consulta de evolución (lo comparten GET /boxeadores/:id/evolucion y GET /evolucion/boxeadores/:id/peso):
 * - sin `hasta`: hoy, en la zona horaria configurada;
 * - sin `desde`: el día del registro más antiguo del boxeador entre mediciones, consumos y rutinas
 *   (si no tiene ninguno, o si es posterior a `hasta`, el período arranca en `hasta`);
 * - con `desde` y `hasta` explícitos se respetan; desde > hasta lanza PeriodoInvalidoException.
 */
@Injectable()
export class PeriodoEvolucionResolver {
    constructor(
        @Inject(MEDICIONES_LECTOR_TOKEN)
        private readonly mediciones: IMedicionesLector,
        @Inject(CONSUMOS_LECTOR_TOKEN)
        private readonly consumos: IConsumosLector,
        @Inject(ENTRENAMIENTOS_LECTOR_TOKEN)
        private readonly entrenamientos: IEntrenamientosLector,
        @Inject(ZONA_HORARIA_TOKEN)
        private readonly zona: string
    ) {}

    async resolver(idBoxeador: number, query: ObtenerEvolucionQueryDto): Promise<PeriodoEvolucion> {
        const hasta = desdeDia(query.hasta ?? hoyEnZona(new Date(), this.zona));

        if (query.desde) {
            const desde = desdeDia(query.desde);
            if (desde > hasta) {
                throw new PeriodoInvalidoException();
            }
            return { desde, hasta };
        }

        const fechas = await Promise.all([
            this.mediciones.findFechaPrimeraMedicion(idBoxeador),
            this.consumos.findFechaPrimerConsumo(idBoxeador),
            this.entrenamientos.findFechaPrimeraRutina(idBoxeador)
        ]);
        const dias = fechas.flatMap((fecha) => (fecha ? [aDia(fecha)] : [])).sort();
        const masAntiguo = dias[0] ? desdeDia(dias[0]) : null;

        return { desde: masAntiguo && masAntiguo < hasta ? masAntiguo : hasta, hasta };
    }
}
