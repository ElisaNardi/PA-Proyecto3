import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../../../../../shared/infrastructure/security/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/infrastructure/security/guards/roles.guard';
import { Roles } from '../../../../../shared/infrastructure/security/decorators/roles.decorator';
import { Rol } from '../../../../../shared/domain/enums';
import { MedicionesRepository } from '../../mediciones.repository';
import { MedicionesFactory } from '../../../domain/factories/mediciones.factory';
import { CrearMedicionDto } from '../dtos';

@Controller('monitoreo/mediciones-fisicas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicionesController {
  constructor(
    private readonly repository: MedicionesRepository,
    private readonly factory: MedicionesFactory,
  ) {}

  @Get()
  @Roles(Rol.BOXEADOR)
  async obtenerMediciones(@Request() req: any) {
    const boxeadorId = req.user.sub;
    const mediciones = await this.repository.findByBoxeador(boxeadorId);
    
    return mediciones.map(m => ({
      id: m.getId(),
      boxeadorId: m.getBoxeadorId(),
      fecha: m.getFecha(),
      peso: m.getPeso(),
      altura: m.getAltura(),
      porcentajeGrasa: m.getPorcentajeGrasa(),
      envergadura: m.getEnvergadura(),
      perimetros: {
        brazo: m.getPerimetroBrazo(),
        pecho: m.getPerimetroPecho(),
        cintura: m.getPerimetroCintura(),
        cadera: m.getPerimetroCadera(),
        muslo: m.getPerimetroMuslo(),
        pantorrilla: m.getPerimetroPantorrilla(),
      },
      categoriaPeso: m.categoriaPeso,
    }));
  }

  @Post()
  @Roles(Rol.BOXEADOR)
  async crearMedicion(@Request() req: any, @Body() dto: CrearMedicionDto) {
    const boxeadorId = req.user.sub;
    
    const medicion = this.factory.crear(
      boxeadorId,
      new Date(),
      dto.peso,
      dto.altura,
      dto.porcentajeGrasa ?? null,
      dto.envergadura ?? null,
      dto.perimetros ? {
        brazo: dto.perimetros.brazo ?? null,
        pecho: dto.perimetros.pecho ?? null,
        cintura: dto.perimetros.cintura ?? null,
        cadera: dto.perimetros.cadera ?? null,
        muslo: dto.perimetros.muslo ?? null,
        pantorrilla: dto.perimetros.pantorrilla ?? null,
      } : null,
      dto.categoriaPeso,
    );

    const saved = await this.repository.save(medicion);

    return {
      id: saved.getId(),
      boxeadorId: saved.getBoxeadorId(),
      fecha: saved.getFecha(),
      peso: saved.getPeso(),
      altura: saved.getAltura(),
      porcentajeGrasa: saved.getPorcentajeGrasa(),
      envergadura: saved.getEnvergadura(),
      perimetros: {
        brazo: saved.getPerimetroBrazo(),
        pecho: saved.getPerimetroPecho(),
        cintura: saved.getPerimetroCintura(),
        cadera: saved.getPerimetroCadera(),
        muslo: saved.getPerimetroMuslo(),
        pantorrilla: saved.getPerimetroPantorrilla(),
      },
      categoriaPeso: saved.categoriaPeso,
    };
  }
}
