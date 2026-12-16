import { Injectable } from "@nestjs/common";

import { Rol } from "../../../../shared/domain/enums";

import { ActualizarPerfilDto, VincularBoxeadorDto } from "../dtos";
import { VincularBoxeadorResponse, BoxeadorVinculadoResponse, PerfilBoxeadorResponse, PerfilUsuarioResponse } from "../responses";
import { VincularBoxeadorAEntrenadorUseCase, ObtenerBoxeadoresDeEntrenadorUseCase, ObtenerPerfilBoxeadorUseCase, ObtenerPerfilUsuarioUseCase, ActualizarPerfilUseCase } from "../use-cases";

@Injectable()
export class UsuariosFacade {
    constructor(
        private readonly vincularBoxeador: VincularBoxeadorAEntrenadorUseCase,
        private readonly obtenerBoxeadoresDeEntrenador: ObtenerBoxeadoresDeEntrenadorUseCase,
        private readonly obtenerPerfilBoxeador: ObtenerPerfilBoxeadorUseCase,
        private readonly obtenerPerfilUsuarioUseCase: ObtenerPerfilUsuarioUseCase,
        private readonly actualizarPerfilUseCase: ActualizarPerfilUseCase
    ) {}

    async vincular(idEntrenadorRuta: number, idEntrenadorAutenticado: number, dto: VincularBoxeadorDto): Promise<VincularBoxeadorResponse> {
        return this.vincularBoxeador.execute(idEntrenadorRuta, idEntrenadorAutenticado, dto);
    }

    async obtenerBoxeadores(idEntrenadorRuta: number, idEntrenadorAutenticado: number): Promise<BoxeadorVinculadoResponse[]> {
        return this.obtenerBoxeadoresDeEntrenador.execute(idEntrenadorRuta, idEntrenadorAutenticado);
    }
    
    async obtenerPerfilDeBoxeador(idBoxeadorRuta: number, idUsuarioAutenticado: number, rolAutenticado: Rol): Promise<PerfilBoxeadorResponse> {
        return this.obtenerPerfilBoxeador.execute(idBoxeadorRuta, idUsuarioAutenticado, rolAutenticado);
    }

    async obtenerPerfilUsuario(idUsuarioAutenticado: number): Promise<PerfilUsuarioResponse> {
        return this.obtenerPerfilUsuarioUseCase.execute(idUsuarioAutenticado);
    }

    async actualizarPerfil(idUsuarioAutenticado: number, dto: ActualizarPerfilDto): Promise<PerfilUsuarioResponse> {
        return this.actualizarPerfilUseCase.execute(idUsuarioAutenticado, dto);
    }
}
