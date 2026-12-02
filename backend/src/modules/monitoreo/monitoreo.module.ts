import { Module } from '@nestjs/common';
import { MonitoreoPersistenceModule } from './infrastructure/persistence/monitoreo-persistence.module';
import { EntrenamientosPersistenceModule } from '../entrenamientos/infrastructure/persistence/entrenamientos-persistence.module';
import { MonitoreoController } from './infrastructure/presentation/controllers/monitoreo.controller';
import { MonitoreoFacade } from './application/facades';
import {
  CalcularReferenciaNutricionalUseCase,
  ObtenerResumenNutricionalUseCase,
  ResolverReferenciaNutricionalUseCase,
  RegistrarConsumoUseCase
} from './application/use-cases';


@Module({
  imports: [MonitoreoPersistenceModule, EntrenamientosPersistenceModule],
  controllers: [MonitoreoController],
  providers: [
    CalcularReferenciaNutricionalUseCase,
    ObtenerResumenNutricionalUseCase,
    ResolverReferenciaNutricionalUseCase,
    RegistrarConsumoUseCase,
    MonitoreoFacade
  ]
})
export class MonitoreoModule {}
