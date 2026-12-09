import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ParseIdPipe } from '../../../../../shared/pipes';

import { Rol } from '../../../../../shared/domain/enums';
import { type JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import { Roles, UsuarioAutenticado } from '../../../../../shared/infrastructure/security/decorators';
import { MedicionFisica } from '../../../domain/entities/medicion-fisica.entity';
import { MedicionesRepository } from '../../mediciones.repository';
import { CrearMedicionDto } from '../dtos';
import { RegistrarMedicionFisicaUseCase } from '../../../application/use-cases/registrar-medicion-fisica.use-case';
import { ListarUltimasMedicionesDeEntrenadorUseCase } from '../../../application/use-cases/listar-ultimas-mediciones-de-entrenador.use-case';

@Controller('monitoreo/mediciones-fisicas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicionesController {
  constructor(
    private readonly repository: MedicionesRepository,
    private readonly registrarMedicion: RegistrarMedicionFisicaUseCase,
    private readonly listarUltimasMediciones: ListarUltimasMedicionesDeEntrenadorUseCase,
  ) {}

  @Get()
  @Roles(Rol.BOXEADOR)
  async obtenerMediciones(@UsuarioAutenticado() usuario: JwtPayload) {
    const mediciones = await this.repository.findByBoxeador(usuario.sub);
    return mediciones.map((medicion) => this.toResponse(medicion));
  }

  @Post()
  @Roles(Rol.BOXEADOR)
  async crearMedicion(
    @UsuarioAutenticado() usuario: JwtPayload,
    @Body() dto: CrearMedicionDto,
  ) {
    const medicion = await this.registrarMedicion.execute(usuario.sub, dto);
    return this.toResponse(medicion);
  }

  @Get('entrenador/:idEntrenador/ultimas')
  @Roles(Rol.ENTRENADOR)
  async obtenerUltimasMedicionesDeEntrenador(
    @Param('idEntrenador', ParseIdPipe) idEntrenador: number,
    @UsuarioAutenticado() usuario: JwtPayload,
  ) {
    const mediciones = await this.listarUltimasMediciones.execute(idEntrenador, usuario.sub);
    return mediciones.map((medicion) => this.toResponse(medicion));
  }

  private toResponse(medicion: MedicionFisica) {
    return {
      id: medicion.getId(),
      boxeadorId: medicion.getBoxeadorId(),
      fecha: medicion.getFecha(),
      peso: medicion.getPeso(),
      altura: medicion.getAltura(),
      porcentajeGrasa: medicion.getPorcentajeGrasa(),
      envergadura: medicion.getEnvergadura(),
      perimetros: {
        brazo: medicion.getPerimetroBrazo(),
        pecho: medicion.getPerimetroPecho(),
        cintura: medicion.getPerimetroCintura(),
        cadera: medicion.getPerimetroCadera(),
        muslo: medicion.getPerimetroMuslo(),
        pantorrilla: medicion.getPerimetroPantorrilla(),
      },
      categoriaPeso: medicion.categoriaPeso,
    };
  }
}
