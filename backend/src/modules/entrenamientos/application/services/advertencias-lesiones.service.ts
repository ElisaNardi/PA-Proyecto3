import { Injectable } from '@nestjs/common';
import { Rol } from '../../../../shared/domain/enums';
import { LesionesFacade } from'../../../lesiones/application/facades';
import { EstadoLesion } from'../../../lesiones/domain/enums';
import { AdvertenciaLesionResponse } from'../responses/asignar-entrenamiento.response';

@Injectable()
export class AdvertenciasLesionesService {

    constructor(
        private readonly lesionesFacade: LesionesFacade
    ) {}

    // Consultar lesiones activas y transformarlas en advertencias.
    async obtener(
        boxeadorId: number,
        entrenadorId: number
    ): Promise<AdvertenciaLesionResponse[]> {

        // Reutilizar la consulta del módulo Lesiones.
        const lesiones = await this.lesionesFacade.consultarLesiones(
            boxeadorId,
            entrenadorId,
            Rol.ENTRENADOR,
            EstadoLesion.ACTIVA
        );

        // Convertir cada lesión en una advertencia informativa.
        return lesiones.map(lesion => ({
            tipo: 'LESION_ACTIVA',

            lesionId: lesion.idLesion,

            zona: lesion.zona,

            mensaje:
                `El boxeador tiene una lesión activa en ${lesion.zona.toLowerCase()}.`
        }));
    }
}