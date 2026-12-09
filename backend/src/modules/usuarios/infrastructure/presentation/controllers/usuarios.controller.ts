import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ParseIdPipe } from '../../../../../shared/pipes';

import { Rol } from "../../../../../shared/domain/enums";

import { type JwtPayload } from "../../../../../shared/infrastructure/security/interfaces";
import { RolesGuard, JwtAuthGuard } from "../../../../../shared/infrastructure/security/guards";
import { Roles, UsuarioAutenticado } from "../../../../../shared/infrastructure/security/decorators";

import { VincularBoxeadorDto } from "../../../application/dtos";
import { BoxeadorVinculadoResponse, PerfilBoxeadorResponse, VincularBoxeadorResponse } from "../../../application/responses";
import { UsuariosFacade } from "../../../application/facades";

@Controller()
export class UsuariosController {
    constructor(
        private readonly usuariosFacade: UsuariosFacade
    ) {}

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
}
