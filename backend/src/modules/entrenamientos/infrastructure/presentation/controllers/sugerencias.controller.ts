import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ParseIdPipe } from '../../../../../shared/pipes';
import { Rol } from '../../../../../shared/domain/enums';
import { Roles, UsuarioAutenticado } from '../../../../../shared/infrastructure/security/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import type { JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';
import { ConsultarSugerenciasDto, EnviarSugerenciaDto, ResolverSugerenciaDto } from '../../../application/dtos/sugerencia.dto';
import { EntrenamientosFacade } from '../../../application/facades/entrenamientos.facade';
import type { SugerenciaEnviadaResponse, SugerenciaResponse, SugerenciaResueltaResponse } from '../../../application/responses/sugerencia.response';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SugerenciasController {
    constructor(private readonly facade: EntrenamientosFacade) {}

    @Post('boxeadores/:idBoxeador/sugerencias')
    @Roles(Rol.BOXEADOR)
    enviar(@Param('idBoxeador', ParseIdPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload, @Body() dto: EnviarSugerenciaDto): Promise<SugerenciaEnviadaResponse> {
        return this.facade.enviarSugerencia(id, usuario.sub, dto);
    }

    @Get('boxeadores/:idBoxeador/sugerencias')
    @Roles(Rol.BOXEADOR)
    propias(@Param('idBoxeador', ParseIdPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload): Promise<SugerenciaResponse[]> {
        return this.facade.consultarSugerenciasEnviadas(id, usuario.sub);
    }

    @Get('entrenadores/:idEntrenador/sugerencias')
    @Roles(Rol.ENTRENADOR)
    recibidas(@Param('idEntrenador', ParseIdPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload, @Query() query: ConsultarSugerenciasDto): Promise<SugerenciaResponse[]> {
        return this.facade.consultarSugerenciasRecibidas(id, usuario.sub, query);
    }

    @Patch('sugerencias/:idSugerencia')
    @Roles(Rol.ENTRENADOR)
    resolver(@Param('idSugerencia', ParseIdPipe) id: number, @UsuarioAutenticado() usuario: JwtPayload, @Body() dto: ResolverSugerenciaDto): Promise<SugerenciaResueltaResponse> {
        return this.facade.resolverSugerencia(id, usuario.sub, dto);
    }
}
