import { Inject, Injectable } from "@nestjs/common";

import { MEDICIONES_REPOSITORY_TOKEN, type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";
import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../domain/ports";
import { Boxeador } from "../../domain/entities";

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
            throw new Error("Usuario no encontrado");
        }

        if (!(usuario instanceof Boxeador)) {
            return {
                idUsuario: usuario.getId()!,
                nombre: usuario.getNombre(),
                email: usuario.getEmail(),
                rol: usuario.getRol(),
                sexo: null,
                categoria: null,
                pesoInicial: null,
                pesoActual: null,
                envergadura: null,
                alturaInicial: null,
                entrenadorId: null
            };
        }

        const historial = await this.mediciones.findByBoxeador(usuario.getId()!);
        const primera = historial[0];
        const ultima = historial[historial.length - 1];

        return {
            idUsuario: usuario.getId()!,
            nombre: usuario.getNombre(),
            email: usuario.getEmail(),
            rol: usuario.getRol(),
            sexo: usuario.getSexo(),
            categoria: ultima?.categoriaPeso ?? usuario.getCategoria(),
            pesoInicial: usuario.getPesoInicial() ?? primera?.getPeso() ?? null,
            pesoActual: ultima?.getPeso() ?? null,
            envergadura: ultima?.getEnvergadura() ?? null,
            alturaInicial: usuario.getAlturaInicial() ?? primera?.getAltura() ?? null,
            entrenadorId: usuario.getEntrenadorId()
        };
    }
}
