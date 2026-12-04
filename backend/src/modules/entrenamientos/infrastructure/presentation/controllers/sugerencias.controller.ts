import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Rol } from '../../../../../shared/domain/enums';
import { Roles, UsuarioAutenticado } from '../../../../../shared/infrastructure/security/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import type { JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';
import { ConsultarSugerenciasDto, EnviarSugerenciaDto, ResolverSugerenciaDto } from '../../../application/dtos/sugerencia.dto';
import { SugerenciasService } from '../../../application/services/sugerencias.service';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SugerenciasController {
    constructor(private readonly sugerencias: SugerenciasService) {}

    @Post('boxeadores/:idBoxeador/sugerencias')
    @Roles(Rol.BOXEADOR)
    enviar(@Param('idBoxeador', ParseIntPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload, @Body() dto: EnviarSugerenciaDto) {
        return this.sugerencias.enviar(id, usuario.sub, dto.texto);
    }

    @Get('boxeadores/:idBoxeador/sugerencias')
    @Roles(Rol.BOXEADOR)
    propias(@Param('idBoxeador', ParseIntPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload) {
        return this.sugerencias.listarPropias(id, usuario.sub);
    }

    @Get('entrenadores/:idEntrenador/sugerencias')
    @Roles(Rol.ENTRENADOR)
    recibidas(@Param('idEntrenador', ParseIntPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload, @Query() query: ConsultarSugerenciasDto) {
        return this.sugerencias.listarRecibidas(id, usuario.sub, query.estado);
    }

    @Patch('sugerencias/:idSugerencia')
    @Roles(Rol.ENTRENADOR)
    async resolver(@Param('idSugerencia', ParseIntPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload, @Body() dto: ResolverSugerenciaDto) {
        await this.sugerencias.resolver(id, usuario.sub, dto.estado);
        return { idSugerencia: id, estado: dto.estado };
    }
}
