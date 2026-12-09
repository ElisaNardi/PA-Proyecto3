//Entrada HTTP y delegación al caso de uso

import {Query, Body, Controller, Post, UseGuards, Get, Param, Patch  } from '@nestjs/common';
import { ParseIdPipe } from '../../../../../shared/pipes';

// Seguridad.
import { JwtAuthGuard, RolesGuard} from '../../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado} from '../../../../../shared/infrastructure/security/decorators';
import type { JwtPayload} from '../../../../../shared/infrastructure/security/interfaces';
import { Rol} from '../../../../../shared/domain/enums';

// Facade.
import {EntrenamientosFacade} from '../../../application/facades/entrenamientos.facade';

// DTOs.
import {AsignarEntrenamientoDto} from '../../../application/dtos/asignar-entrenamiento.dto';
import { CrearObjetivoDto } from '../../../application/dtos/crear-objetivo.dto';
import { ModificarObjetivoDto } from'../../../application/dtos/modificar-objetivo.dto';

// Responses.
import {AsignarEntrenamientoResponse} from '../../../application/responses/asignar-entrenamiento.response';
import { ObjetivoResponse } from '../../../application/responses/objetivo.response';

import { ConsultarEntrenamientosQueryDto } from'../../../application/dtos/consultar-entrenamientos-query.dto';
import { AjustarEntrenamientoDto } from'../../../application/dtos/ajustar-entrenamiento.dto';
import { CrearRutinaDto } from'../../../application/dtos/asignar-entrenamiento.dto';
import { EntrenamientoResumenResponse, EntrenamientoDetalleResponse, AjustarEntrenamientoResponse, AgregarRutinaResponse} from '../../../application/responses/entrenamiento.response';
import { AdvertenciaLesionResponse } from '../../../application/responses/asignar-entrenamiento.response';

// Ruta base: /api/entrenamientos.
@Controller('entrenamientos')
export class EntrenamientosController {

    constructor(
        private readonly facade: EntrenamientosFacade
    ) {}

    // HU-01: Asignar un entrenamiento.
    // Solo puede realizar esta operación un entrenador.
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async asignarEntrenamiento(
        @UsuarioAutenticado()
        usuario: JwtPayload,
        @Body()
        dto: AsignarEntrenamientoDto
    ): Promise<AsignarEntrenamientoResponse> {
        return this.facade.asignarEntrenamiento(
            usuario.sub,
            dto
        );
    }

    // HU-02: Crear un objetivo asociado a un entrenamiento.
    // POST /entrenamientos/:idEntrenamiento/objetivos
    @Post(':idEntrenamiento/objetivos')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async definirObjetivo(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload,
        @Body()
        dto: CrearObjetivoDto
    ): Promise<ObjetivoResponse> {
        return this.facade.definirObjetivo(
            entrenamientoId,
            usuario.sub,
            dto
        );
    }

    // HU-02: Modificar un objetivo existente.
    // Solo el entrenador puede realizar modificaciones.
    @Patch(':idEntrenamiento/objetivos/:idObjetivo')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async modificarObjetivo(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @Param('idObjetivo', ParseIdPipe)
        objetivoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload,
        @Body()
        dto: ModificarObjetivoDto
    ): Promise<ObjetivoResponse> {
        return this.facade.modificarObjetivo(
            entrenamientoId,
            objetivoId,
            usuario.sub,
            dto
        );
    }

    // HU-02: Consultar los objetivos de un entrenamiento.
    // Pueden acceder el boxeador propietario y su entrenador.
    @Get(':idEntrenamiento/objetivos')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR, Rol.BOXEADOR)
    async consultarObjetivos(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload
    ): Promise<ObjetivoResponse[]> {
        return this.facade.consultarObjetivos(
            entrenamientoId,
            usuario.sub,
            usuario.rol
        );
    }

    // HU-03: listar entrenamientos.
    // GET /entrenamientos?boxeadorId=7&estado=PENDIENTE
    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR, Rol.ENTRENADOR)
    async consultarEntrenamientos(
        @UsuarioAutenticado()
        usuario: JwtPayload,
        @Query()
        query: ConsultarEntrenamientosQueryDto
    ): Promise<EntrenamientoResumenResponse[]> {
        return this.facade.consultarEntrenamientos(
            usuario.sub,
            usuario.rol,
            query
        );
    }

    // HU-03: consultar el detalle de un entrenamiento.
    // GET /entrenamientos/:idEntrenamiento
    @Get(':idEntrenamiento')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.BOXEADOR, Rol.ENTRENADOR)
    async obtenerEntrenamiento(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload
    ): Promise<EntrenamientoDetalleResponse> {
        return this.facade.obtenerEntrenamiento(
            entrenamientoId,
            usuario.sub,
            usuario.rol
        );
    }

    // HU-05: modificar las fechas y el tipo de entrenamiento.
    // PATCH /entrenamientos/:idEntrenamiento
    @Patch(':idEntrenamiento')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async ajustarEntrenamiento(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload,
        @Body()
        dto: AjustarEntrenamientoDto
    ): Promise<AjustarEntrenamientoResponse> {
        return this.facade.ajustarEntrenamiento(
            entrenamientoId,
            usuario.sub,
            dto
        );
    }

    // HU-05: agregar una rutina a un entrenamiento.
    // POST /entrenamientos/:idEntrenamiento/rutinas
    @Post(':idEntrenamiento/rutinas')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async agregarRutina(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload,
        @Body()
        dto: CrearRutinaDto
    ): Promise<AgregarRutinaResponse> {
        return this.facade.agregarRutina(
            entrenamientoId,
            usuario.sub,
            dto
        );
    }

    // HU-05: consultar las lesiones antes de confirmar un ajuste.
    // GET /entrenamientos/:idEntrenamiento/advertencias
    @Get(':idEntrenamiento/advertencias')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Rol.ENTRENADOR)
    async consultarAdvertencias(
        @Param('idEntrenamiento', ParseIdPipe)
        entrenamientoId: number,
        @UsuarioAutenticado()
        usuario: JwtPayload
    ): Promise<AdvertenciaLesionResponse[]> {
        return this.facade.consultarAdvertencias(
            entrenamientoId,
            usuario.sub
        );
    }
}