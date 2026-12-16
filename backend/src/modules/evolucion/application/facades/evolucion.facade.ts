import { Injectable } from "@nestjs/common";

import { Rol } from "../../../../shared/domain/enums";

import { ObtenerEvolucionQueryDto } from "../dtos";
import { EvolucionResponse } from "../responses";
import { ObtenerEvolucionBoxeadorUseCase } from "../use-cases";
import { ObtenerEvolucionDePesoUseCase } from "../use-cases/obtener-evolucion-de-peso.use-case";

@Injectable()
export class EvolucionFacade {
    constructor(
        private readonly obtenerEvolucionBoxeador: ObtenerEvolucionBoxeadorUseCase,
        private readonly obtenerEvolucionPeso: ObtenerEvolucionDePesoUseCase
    ) {}

    async obtenerEvolucion(idBoxeadorRuta: number, idUsuarioAutenticado: number, rolAutenticado: Rol, query: ObtenerEvolucionQueryDto): Promise<EvolucionResponse> {
        return this.obtenerEvolucionBoxeador.execute(idBoxeadorRuta, idUsuarioAutenticado, rolAutenticado, query);
    }

    async obtenerEvolucionDePeso(idBoxeadorRuta: number, idUsuarioAutenticado: number, rolAutenticado: Rol, query: ObtenerEvolucionQueryDto) {
        return this.obtenerEvolucionPeso.execute(idBoxeadorRuta, idUsuarioAutenticado, rolAutenticado, query);
    }
}
