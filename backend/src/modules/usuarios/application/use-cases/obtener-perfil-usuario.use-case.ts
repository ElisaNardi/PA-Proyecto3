import { Inject, Injectable } from "@nestjs/common";

import { MEDICIONES_REPOSITORY_TOKEN, type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";
import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../domain/ports";
import { Boxeador } from "../../domain/entities";

import { UsuarioNoEncontradoException } from "../exceptions";
import { UsuariosResponseMapper } from "../mappers";
import { PerfilUsuarioResponse } from "../responses";

@Injectable()
export class ObtenerPerfilUsuarioUseCase {
    constructor(
        @Inject(USUARIOS_REPOSITORY_TOKEN)
        private readonly usuarios: IUsuariosRepository,
        @Inject(MEDICIONES_REPOSITORY_TOKEN)
        private readonly mediciones: IMedicionesRepository
    ) {}

    async execute(idUsuarioAutenticado: number): Promise<PerfilUsuarioResponse> {
        const usuario = await this.usuarios.findById(idUsuarioAutenticado);
        if (!usuario) {
            throw new UsuarioNoEncontradoException();
        }

        const historial = usuario instanceof Boxeador
            ? await this.mediciones.findByBoxeador(idUsuarioAutenticado)
            : [];
        return UsuariosResponseMapper.toPerfilUsuarioResponse(usuario, historial);
    }
}
