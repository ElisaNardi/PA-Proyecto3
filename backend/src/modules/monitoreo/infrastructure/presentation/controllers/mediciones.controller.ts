import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ParseIdPipe } from '../../../../../shared/pipes';

import { Rol } from '../../../../../shared/domain/enums';
import { type JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado } from '../../../../../shared/infrastructure/security/decorators';
import { CrearMedicionDto } from '../../../application/dtos';
import { MonitoreoFacade } from '../../../application/facades';
import { MedicionFisicaResponse } from '../../../application/responses';

@Controller('monitoreo/mediciones-fisicas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicionesController {
  constructor(private readonly monitoreoFacade: MonitoreoFacade) {}

  @Get()
  @Roles(Rol.BOXEADOR)
  obtenerMediciones(@UsuarioAutenticado() usuario: JwtPayload): Promise<MedicionFisicaResponse[]> {
    return this.monitoreoFacade.obtenerMediciones(usuario.sub);
  }

  @Post()
  @Roles(Rol.BOXEADOR)
  crearMedicion(
    @UsuarioAutenticado() usuario: JwtPayload,
    @Body() dto: CrearMedicionDto,
  ): Promise<MedicionFisicaResponse> {
    return this.monitoreoFacade.registrarMedicion(usuario.sub, dto);
  }

  @Get('entrenador/:idEntrenador/ultimas')
  @Roles(Rol.ENTRENADOR)
  obtenerUltimasMedicionesDeEntrenador(
    @Param('idEntrenador', ParseIdPipe) idEntrenador: number,
    @UsuarioAutenticado() usuario: JwtPayload,
  ): Promise<MedicionFisicaResponse[]> {
    return this.monitoreoFacade.listarUltimasMediciones(idEntrenador, usuario.sub);
  }
}
