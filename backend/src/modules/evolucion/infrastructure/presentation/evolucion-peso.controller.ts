import { BadRequestException, Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ParseIdPipe } from '../../../../shared/pipes';

import { Rol } from '../../../../shared/domain/enums';
import { type JwtPayload } from '../../../../shared/infrastructure/security/interfaces';
import { JwtAuthGuard, RolesGuard } from '../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado } from '../../../../shared/infrastructure/security/decorators';
import { ObtenerEvolucionDePesoUseCase } from '../../application/use-cases/obtener-evolucion-de-peso.use-case';
import { EvolucionPesoQueryDto } from './dtos/evolucion-peso-query.dto';
import { finDelDia } from '../evolucion.lector';

@Controller('evolucion')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EvolucionPesoController {
  constructor(private readonly obtenerEvolucion: ObtenerEvolucionDePesoUseCase) {}

  @Get('boxeadores/:idBoxeador/peso')
  @Roles(Rol.BOXEADOR, Rol.ENTRENADOR)
  async obtenerEvolucionDePeso(
    @Param('idBoxeador', ParseIdPipe) boxeadorId: number,
    @UsuarioAutenticado() usuario: JwtPayload,
    @Query() query: EvolucionPesoQueryDto,
  ) {
    const desde = query.desde ? new Date(query.desde) : undefined;
    const hasta = query.hasta ? new Date(query.hasta) : undefined;
    if (desde && hasta && desde > hasta) {
      throw new BadRequestException('"desde" no puede ser posterior a "hasta"');
    }
    return this.obtenerEvolucion.execute(boxeadorId, usuario.sub, usuario.rol, desde, hasta ? finDelDia(hasta) : undefined);
  }
}
