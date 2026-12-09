import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ParseIdPipe } from '../../../../../shared/pipes';

import { type JwtPayload } from "../../../../../shared/infrastructure/security/interfaces";
import { JwtAuthGuard, RolesGuard } from "../../../../../shared/infrastructure/security/guards";
import { Roles, UsuarioAutenticado } from "../../../../../shared/infrastructure/security/decorators";
import { Rol } from "../../../../../shared/domain/enums";

import { RegistrarLesionDto, ActualizarEstadoLesionDto, ConsultarLesionesQueryDto } from "../../../application/dtos";
import { LesionResponse, ActualizarEstadoLesionResponse, LesionDetalleResponse } from "../../../application/responses";
import { LesionesFacade } from "../../../application/facades";

@Controller()
export class LesionesController {
    constructor(
        private readonly facade: LesionesFacade
    ) {}

    @Get('boxeadores/:idBoxeador/lesiones')
    @UseGuards(JwtAuthGuard)
    async consultarLesiones(
        @Param('idBoxeador', ParseIdPipe) idBoxeador: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Query() query: ConsultarLesionesQueryDto
    ): Promise<LesionResponse[]> {
        return this.facade.consultarLesiones(idBoxeador, usuario.sub, usuario.rol, query.estado);
    }

    @Post('boxeadores/:idBoxeador/lesiones')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR)
    async registrarLesion(
        @Param('idBoxeador', ParseIdPipe) idBoxeador: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() body: RegistrarLesionDto
    ): Promise<LesionResponse> {
        return this.facade.registrarLesion(idBoxeador, usuario.sub, body);
    }

    @Get('lesiones/:idLesion')
    @UseGuards(JwtAuthGuard)
    async obtenerLesion(
        @Param('idLesion', ParseIdPipe) idLesion: number,
        @UsuarioAutenticado() usuario: JwtPayload
    ): Promise<LesionDetalleResponse> {
        return this.facade.obtenerLesion(idLesion, usuario.sub, usuario.rol);
    }

    @Patch('lesiones/:idLesion/estado')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR)
    async actualizarEstadoLesion(
        @Param('idLesion', ParseIdPipe) idLesion: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() body: ActualizarEstadoLesionDto
    ): Promise<ActualizarEstadoLesionResponse> {
        return this.facade.actualizarEstadoLesion(idLesion, usuario.sub, body);
    }
}
