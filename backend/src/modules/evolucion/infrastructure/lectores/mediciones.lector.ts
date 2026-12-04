import { Inject, Injectable } from "@nestjs/common";

import { type IMedicionesRepository, MEDICIONES_REPOSITORY_TOKEN } from "../../../monitoreo/domain/ports/mediciones-repository.port";

import { type IMedicionesLector, type PesoRegistrado } from "../../domain/ports";

import { finDelDia } from "./fechas";

// Responde el puerto de pesos con las mediciones físicas que guarda Monitoreo.
@Injectable()
export class MedicionesLector implements IMedicionesLector {
    constructor(
        @Inject(MEDICIONES_REPOSITORY_TOKEN)
        private readonly mediciones: IMedicionesRepository
    ) {}

    async findPesosEntre(boxeadorId: number, desde: Date | null, hasta: Date): Promise<PesoRegistrado[]> {
        // El repositorio de Monitoreo ya las devuelve ordenadas de la más vieja a la más nueva.
        const mediciones = await this.mediciones.findByBoxeador(boxeadorId, desde ?? undefined, finDelDia(hasta));

        return mediciones.map(medicion => ({ fecha: medicion.fecha, peso: medicion.peso }));
    }
}
