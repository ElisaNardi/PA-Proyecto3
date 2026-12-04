import { Inject, Injectable } from "@nestjs/common";

import { GestorEntityManager } from "../../../../shared/infrastructure/unit-of-work";

import {
    type IReferenciasNutricionalesRepository,
    REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN
} from "../../../monitoreo/domain/ports";
import { RegistroConsumoOrmEntity } from "../../../monitoreo/infrastructure/persistence/entities";

import { type ConsumoRegistrado, type IConsumosLector } from "../../domain/ports";

import { agruparCaloriasPorDia } from "./agrupar-calorias-por-dia";
import { finDelDia } from "./fechas";

// Responde el puerto de consumos con lo que guarda Monitoreo (registros de consumo y referencia nutricional).
@Injectable()
export class ConsumosLector implements IConsumosLector {
    constructor(
        private readonly gestor: GestorEntityManager,
        @Inject(REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN)
        private readonly referencias: IReferenciasNutricionalesRepository
    ) {}

    // El repositorio de consumos de Monitoreo solo lee de a un día, así que acá se consulta el período entero.
    async findConsumosEntre(boxeadorId: number, desde: Date, hasta: Date): Promise<ConsumoRegistrado[]> {
        const registros = await this.gestor.actual
            .createQueryBuilder(RegistroConsumoOrmEntity, 'registro')
            .where('registro.boxeadorId = :boxeadorId', { boxeadorId })
            .andWhere('registro.fecha >= :desde AND registro.fecha <= :hasta', { desde, hasta: finDelDia(hasta) })
            .orderBy('registro.fecha', 'ASC')
            .getMany();

        return agruparCaloriasPorDia(
            registros.map(registro => ({ fecha: registro.fecha, calorias: Number(registro.caloriasConsumidas) }))
        );
    }

    // Monitoreo solo informa la referencia vigente hoy (aprobada y sin fecha de fin), no la de una fecha pasada.
    async findMetaDiariaVigente(boxeadorId: number, _fecha: Date): Promise<number | null> {
        const vigentes = await this.referencias.findVigentesByBoxeadorId(boxeadorId);

        // Vienen de la más nueva a la más vieja.
        return vigentes[0]?.getCaloriasDiarias() ?? null;
    }
}
