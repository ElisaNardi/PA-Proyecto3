import { Module } from '@nestjs/common';

import { EntrenamientosPersistenceModule } from '../entrenamientos/infrastructure/persistence/entrenamientos-persistence.module';
import { MonitoreoFacade } from './application/facades';
import {
  CalcularReferenciaNutricionalUseCase,
  ObtenerResumenNutricionalUseCase,
  RegistrarConsumoUseCase,
  ResolverReferenciaNutricionalUseCase,
} from './application/use-cases';
import { MedicionesFactory } from './domain/factories/mediciones.factory';
import { MedicionesRepository } from './infrastructure/mediciones.repository';
import { MonitoreoPersistenceModule } from './infrastructure/persistence/monitoreo-persistence.module';
import { MedicionesController } from './infrastructure/presentation/controllers/mediciones.controller';
import { MonitoreoController } from './infrastructure/presentation/controllers/monitoreo.controller';

@Module({
  imports: [MonitoreoPersistenceModule, EntrenamientosPersistenceModule],
  controllers: [MonitoreoController, MedicionesController],
  providers: [
    CalcularReferenciaNutricionalUseCase,
    ObtenerResumenNutricionalUseCase,
    ResolverReferenciaNutricionalUseCase,
    RegistrarConsumoUseCase,
    MonitoreoFacade,
    MedicionesRepository,
    MedicionesFactory,
  ],
})
export class MonitoreoModule {}
