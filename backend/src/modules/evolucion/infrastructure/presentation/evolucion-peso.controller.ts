import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ParseIdPipe } from '../../../../shared/pipes';

import { Rol } from '../../../../shared/domain/enums';
import { type JwtPayload } from '../../../../shared/infrastructure/security/interfaces';
import { JwtAuthGuard, RolesGuard } from '../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado } from '../../../../shared/infrastructure/security/decorators';
import { ObtenerEvolucionQueryDto } from '../../application/dtos';
import { ObtenerEvolucionDePesoUseCase } from '../../application/use-cases/obtener-evolucion-de-peso.use-case';

@Controller('evolucion')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EvolucionPesoController {
  constructor(private readonly obtenerEvolucion: ObtenerEvolucionDePesoUseCase) {}

  @Get('boxeadores/:idBoxeador/peso')
  @Roles(Rol.BOXEADOR, Rol.ENTRENADOR)
  async obtenerEvolucionDePeso(
    @Param('idBoxeador', ParseIdPipe) boxeadorId: number,
    @UsuarioAutenticado() usuario: JwtPayload,
    @Query() query: ObtenerEvolucionQueryDto,
  ) {
    return this.obtenerEvolucion.execute(boxeadorId, usuario.sub, usuario.rol, query);
  }
}
