import { Inject, Injectable } from "@nestjs/common";

import { MEDICIONES_REPOSITORY_TOKEN, type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";

import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../domain/ports";

import { BoxeadorVinculadoResponse } from "../responses";
import { UsuariosResponseMapper } from "../mappers";
import { AutorizacionValidator } from "../services";

@Injectable()
export class ObtenerBoxeadoresDeEntrenadorUseCase {
    constructor(
        @Inject(USUARIOS_REPOSITORY_TOKEN)
        private readonly usuarios: IUsuariosRepository,
        @Inject(MEDICIONES_REPOSITORY_TOKEN)
        private readonly mediciones: IMedicionesRepository
    ) {}

    async execute(idEntrenadorRuta: number, idEntrenadorAutenticado: number): Promise<BoxeadorVinculadoResponse[]> {
        AutorizacionValidator.validar(idEntrenadorRuta, idEntrenadorAutenticado);

        const boxeadores = await this.usuarios.findBoxeadoresByEntrenador(idEntrenadorRuta);

        // Misma fuente que el perfil: la categoría de la última medición de cada boxeador (una sola consulta).
        const ultimas = await this.mediciones.findUltimaPorBoxeadores(boxeadores.map((b) => b.getId()!));
        const categoriaPorBoxeador = new Map(ultimas.map((m) => [m.boxeadorId, m.categoriaPeso]));

        return boxeadores.map((b) => UsuariosResponseMapper.toBoxeadorVinculadoResponse(b, categoriaPorBoxeador.get(b.getId()!)));
    }
}
