import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ParseIdPipe } from '../../../../../shared/pipes';
import { Rol } from "../../../../../shared/domain/enums";

import { type JwtPayload } from "../../../../../shared/infrastructure/security/interfaces";
import { RolesGuard, JwtAuthGuard } from "../../../../../shared/infrastructure/security/guards";
import { Roles, UsuarioAutenticado } from "../../../../../shared/infrastructure/security/decorators";

import { VincularBoxeadorDto } from "../../../application/dtos";
import { BoxeadorVinculadoResponse, PerfilBoxeadorResponse, PerfilUsuarioResponse, VincularBoxeadorResponse } from "../../../application/responses";
import { UsuariosFacade } from "../../../application/facades";
import { ActualizarPerfilDto } from "../../../application/dtos/actualizar-perfil.dto";

@Controller()
export class UsuariosController {
    constructor(
        private readonly usuariosFacade: UsuariosFacade
    ) {}

    @Get('usuarios/me')
    @UseGuards(JwtAuthGuard)
    async obtenerPerfilUsuario(
        @UsuarioAutenticado() usuario: JwtPayload
    ): Promise<PerfilUsuarioResponse> {
        return this.usuariosFacade.obtenerPerfilUsuario(usuario.sub);
    }

    @Post('entrenadores/:idEntrenador/boxeadores')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async vincular(
        @Param('idEntrenador', ParseIdPipe) idEntrenador: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() dto: VincularBoxeadorDto
    ): Promise<VincularBoxeadorResponse> {
        return this.usuariosFacade.vincular(idEntrenador, usuario.sub, dto);
    }

    @Get('entrenadores/:idEntrenador/boxeadores')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async obtenerBoxeadores(
        @Param('idEntrenador', ParseIdPipe) idEntrenador: number,
        @UsuarioAutenticado() usuario: JwtPayload
    ): Promise<BoxeadorVinculadoResponse[]> {
        return this.usuariosFacade.obtenerBoxeadores(idEntrenador, usuario.sub);
    }

    @Get('boxeadores/:idBoxeador')
    @UseGuards(JwtAuthGuard)
    async obtenerPerfilBoxeador(
        @Param('idBoxeador', ParseIdPipe) idBoxeador: number,
        @UsuarioAutenticado() usuario: JwtPayload
    ): Promise<PerfilBoxeadorResponse> {
        return this.usuariosFacade.obtenerPerfilDeBoxeador(idBoxeador, usuario.sub, usuario.rol);
    }
    
    @Patch('usuarios/me')
    @UseGuards(JwtAuthGuard)
    actualizarMiPerfil(
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() dto: ActualizarPerfilDto
    ) {
        return this.usuariosFacade.actualizarPerfil(String(usuario.sub), dto);
    }
}
