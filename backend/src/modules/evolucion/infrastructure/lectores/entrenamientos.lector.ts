import { Inject, Injectable } from "@nestjs/common";

import { type Entrenamiento } from "../../../entrenamientos/domain/entities";
import {
    type IEntrenamientosRepository,
    ENTRENAMIENTOS_REPOSITORY_TOKEN
} from "../../../entrenamientos/domain/ports/entrenamientos-repository.port";

import { type IEntrenamientosLector, type RutinaAsignada } from "../../domain/ports";

import { finDelDia } from "./fechas";

// Responde el puerto de entrenamientos con lo que guarda el módulo Entrenamientos.
@Injectable()
export class EntrenamientosLector implements IEntrenamientosLector {
    constructor(
        @Inject(ENTRENAMIENTOS_REPOSITORY_TOKEN)
        private readonly entrenamientos: IEntrenamientosRepository
    ) {}

    // La rutina no tiene fecha propia: cuenta en el período si su entrenamiento coincide con él.
    async findRutinasEntre(boxeadorId: number, desde: Date, hasta: Date): Promise<RutinaAsignada[]> {
        const entrenamientos = await this.entrenamientos.findByBoxeadorId(boxeadorId);

        return entrenamientos
            .filter(entrenamiento => this.coincideConElPeriodo(entrenamiento, desde, hasta))
            .flatMap(entrenamiento => entrenamiento.getRutinas())
            .map(rutina => ({ completada: rutina.estaCompletada() }));
    }

    // Objetivo vigente = el último objetivo con peso del entrenamiento más reciente que tenga alguno.
    async findPesoObjetivoVigente(boxeadorId: number): Promise<number | null> {
        const entrenamientos = await this.entrenamientos.findByBoxeadorId(boxeadorId);

        const masRecientesPrimero = [...entrenamientos]
            .sort((a, b) => b.getFechaInicio().getTime() - a.getFechaInicio().getTime());

        for (const entrenamiento of masRecientesPrimero) {
            const objetivos = entrenamiento.getObjetivos().reverse();
            for (const objetivo of objetivos) {
                const peso = objetivo.getPesoObjetivo();
                if (peso !== null) {
                    return peso;
                }
            }
        }
        return null;
    }

    // Un entrenamiento sin fecha de fin sigue abierto: coincide con cualquier período posterior a su inicio.
    private coincideConElPeriodo(entrenamiento: Entrenamiento, desde: Date, hasta: Date): boolean {
        const empiezaAntesDeQueTermine = entrenamiento.getFechaInicio() <= finDelDia(hasta);
        const fin = entrenamiento.getFechaFin();
        const terminaDespuesDeQueEmpiece = fin === null || finDelDia(fin) >= desde;

        return empiezaAntesDeQueTermine && terminaDespuesDeQueEmpiece;
    }
}
