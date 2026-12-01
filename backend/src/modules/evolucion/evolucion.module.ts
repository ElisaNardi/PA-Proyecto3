import { Module } from '@nestjs/common';
import { EvolucionController } from './infrastructure/presentation/evolucion.controller';
import { MonitoreoModule } from '../monitoreo/monitoreo.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { ObtenerEvolucionDePesoUseCase } from './application/use-cases/obtener-evolucion-de-peso.use-case';

@Module({
  imports: [MonitoreoModule, UsuariosModule],
  controllers: [EvolucionController],
  providers: [ObtenerEvolucionDePesoUseCase]
})
export class EvolucionModule {}
