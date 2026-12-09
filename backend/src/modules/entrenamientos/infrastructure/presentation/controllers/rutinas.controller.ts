
import {Delete, HttpCode, Body, Controller, HttpStatus, UseGuards, Get, Param, Patch  } from '@nestjs/common';
import { ParseIdPipe } from '../../../../../shared/pipes';

// Componentes de seguridad existentes.
import {JwtAuthGuard, RolesGuard} from '../../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado} from '../../../../../shared/infrastructure/security/decorators';
import type { JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';
import { Rol } from '../../../../../shared/domain/enums';

// Facade del módulo Entrenamientos.
import { EntrenamientosFacade } from'../../../application/facades/entrenamientos.facade';

// DTOs.
import { RegistrarCumplimientoDto, CompletarRutinaDto} from '../../../application/dtos/registrar-cumplimiento.dto';
import { AjustarRutinaDto } from  '../../../application/dtos/ajustar-rutina.dto';

// Responses.
import {CumplimientoEjercicioResponse, RutinaDetalleResponse, AjustarRutinaResponse} from '../../../application/responses/entrenamiento.response';

@Controller('rutinas')
export class RutinasController {
    constructor(
        private readonly facade: EntrenamientosFacade
    ) {}
    // HU-04: registrar el cumplimiento de un ejercicio.
    // PATCH /rutinas/:idRutina/ejercicios/:idEjercicio/cumplimiento
    @Patch(':idRutina/ejercicios/:idEjercicio/cumplimiento')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR)
    async registrarCumplimiento(

        @Param('idRutina', ParseIdPipe)
        rutinaId: number,

        @Param('idEjercicio', ParseIdPipe)
        ejercicioId: number,

        @UsuarioAutenticado()
        usuario: JwtPayload,

        @Body()
        dto: RegistrarCumplimientoDto

    ): Promise<CumplimientoEjercicioResponse> {

        return this.facade.registrarCumplimiento(
            rutinaId,
            ejercicioId,
            usuario.sub,
            dto
        );
    }


    // HU-04: marcar la rutina completa como realizada.
    // PATCH /rutinas/:idRutina/cumplimiento
    @Patch(':idRutina/cumplimiento')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR)
    async completarRutina(

        @Param('idRutina', ParseIdPipe)
        rutinaId: number,

        @UsuarioAutenticado()
        usuario: JwtPayload,

        // El DTO verifica que completado sea true.
        @Body()
        _dto: CompletarRutinaDto

    ): Promise<RutinaDetalleResponse> {

        return this.facade.completarRutina(
            rutinaId,
            usuario.sub
        );
    }


    // HU-05: agregar, editar o eliminar ejercicios.
    // PATCH /rutinas/:idRutina
    @Patch(':idRutina')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async ajustarRutina(

        @Param('idRutina', ParseIdPipe)
        rutinaId: number,

        @UsuarioAutenticado()
        usuario: JwtPayload,

        @Body()
        dto: AjustarRutinaDto

    ): Promise<AjustarRutinaResponse> {

        return this.facade.ajustarRutina(
            rutinaId,
            usuario.sub,
            dto
        );
    }


    // HU-05: eliminar una rutina existente.
    // DELETE /rutinas/:idRutina
    @Delete(':idRutina')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async eliminarRutina(

        @Param('idRutina', ParseIdPipe)
        rutinaId: number,

        @UsuarioAutenticado()
        usuario: JwtPayload

    ): Promise<void> {

        await this.facade.eliminarRutina(
            rutinaId,
            usuario.sub
        );
    }
}