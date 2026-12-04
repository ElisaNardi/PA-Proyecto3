import { ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { MEDICIONES_REPOSITORY_TOKEN, type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";

import { Rol } from "../../../../shared/domain/enums";


import { PerfilBoxeadorResponse } from "../responses";
import { UsuariosResponseMapper } from "../mappers";
import { BoxeadorFinder } from "../services";

@Injectable()
export class ObtenerPerfilBoxeadorUseCase {
    constructor(
        private readonly finder: BoxeadorFinder,
        @Inject(MEDICIONES_REPOSITORY_TOKEN)
        private readonly mediciones: IMedicionesRepository
    ) {}

    async execute(idBoxeadorRuta: number, idUsuarioAutenticado: number, rolAutenticado: Rol): Promise<PerfilBoxeadorResponse> {
        const usuario = await this.finder.findOrFail(idBoxeadorRuta);

        const esElPropioBoxeador = rolAutenticado === Rol.BOXEADOR && idUsuarioAutenticado === usuario.getId();
        const esSuEntrenador = rolAutenticado === Rol.ENTRENADOR && idUsuarioAutenticado === usuario.getEntrenadorId();

        if (!esElPropioBoxeador && !esSuEntrenador) {
            throw new ForbiddenException();
        }

        const perfil = UsuariosResponseMapper.toPerfilBoxeadorResponse(usuario);
        // El historial está ordenado por fecha e ID, de la primera medición a la última.
        const historial = await this.mediciones.findByBoxeador(idBoxeadorRuta);
        const primera = historial[0];
        const ultima = historial[historial.length - 1];

        return {
            ...perfil,
            pesoInicial: perfil.pesoInicial ?? primera?.getPeso() ?? null,
            alturaInicial: perfil.alturaInicial ?? primera?.getAltura() ?? null,
            categoria: ultima?.categoriaPeso ?? perfil.categoria,
            pesoActual: ultima?.getPeso() ?? null,
            envergadura: ultima?.getEnvergadura() ?? null
        };
    }
}
