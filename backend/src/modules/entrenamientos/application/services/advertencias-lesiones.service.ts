import { Injectable } from '@nestjs/common';
import { Rol } from '../../../../shared/domain/enums';
import { LesionesFacade } from'../../../lesiones/application/facades';
import { EstadoLesion } from'../../../lesiones/domain/enums';
import { AdvertenciaLesionResponse } from'../responses/asignar-entrenamiento.response';
import { AdvertenciasLesionesMapper } from '../mappers/advertencias-lesiones.mapper';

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

        // Una advertencia por zona con lesión activa (no una por lesión).
        return AdvertenciasLesionesMapper.desdeLesionesActivas(lesiones);
    }
}
