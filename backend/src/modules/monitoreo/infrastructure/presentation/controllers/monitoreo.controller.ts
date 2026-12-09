import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ParseIdPipe } from '../../../../../shared/pipes';

import { Rol } from '../../../../../shared/domain/enums';
import type { JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado } from '../../../../../shared/infrastructure/security/decorators';
import { MonitoreoFacade } from '../../../application/facades';
import {
    CalcularReferenciaNutricionalDto,
    ObtenerResumenNutricionalDto,
    RegistrarConsumoDto,
    ResolverReferenciaNutricionalDto
} from '../../../application/dtos';
import { ReferenciaNutricionalResponse, RegistroConsumoResponse, ResumenNutricionalResponse } from '../../../application/responses';

@Controller()
export class MonitoreoController {
    constructor(private readonly monitoreoFacade: MonitoreoFacade) {}

    @Post('boxeadores/:idBoxeador/referencias-nutricionales')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR)
    calcularReferencia(
        @Param('idBoxeador', ParseIdPipe) idBoxeador: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() dto: CalcularReferenciaNutricionalDto
    ): Promise<ReferenciaNutricionalResponse> {
        return this.monitoreoFacade.calcularReferencia(idBoxeador, usuario.sub, dto);
    }

    @Post('boxeadores/:idBoxeador/registros-consumo')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR)
    registrarConsumo(
        @Param('idBoxeador', ParseIdPipe) idBoxeador: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() dto: RegistrarConsumoDto
    ): Promise<RegistroConsumoResponse> {
        return this.monitoreoFacade.registrarConsumo(idBoxeador, usuario.sub, dto);
    }

    @Get('boxeadores/:idBoxeador/nutricion')
    @UseGuards(JwtAuthGuard)
    obtenerResumenNutricional(
        @Param('idBoxeador', ParseIdPipe) idBoxeador: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Query() query: ObtenerResumenNutricionalDto
    ): Promise<ResumenNutricionalResponse> {
        return this.monitoreoFacade.obtenerResumenNutricional(idBoxeador, usuario.sub, usuario.rol, query);
    }

    @Patch('referencias-nutricionales/:idReferenciaNutricional')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    resolverReferencia(
        @Param('idReferenciaNutricional', ParseIdPipe) idReferenciaNutricional: number,
        @UsuarioAutenticado() usuario: JwtPayload,
        @Body() dto: ResolverReferenciaNutricionalDto
    ): Promise<ReferenciaNutricionalResponse> {
        return this.monitoreoFacade.resolverReferencia(
            idReferenciaNutricional,
            usuario.sub,
            usuario.rol,
            dto
        );
    }

}