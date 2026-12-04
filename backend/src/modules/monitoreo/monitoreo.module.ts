import { Module } from '@nestjs/common';

import { EntrenamientosPersistenceModule } from '../entrenamientos/infrastructure/persistence/entrenamientos-persistence.module';
import { UsuariosPersistenceModule } from '../usuarios/infrastructure/persistence/usuarios-persistence.module';
import { MonitoreoFacade } from './application/facades';
import {
  CalcularReferenciaNutricionalUseCase,
  ListarUltimasMedicionesDeEntrenadorUseCase,
  ObtenerResumenNutricionalUseCase,
  RegistrarMedicionFisicaUseCase,
  RegistrarConsumoUseCase,
  ResolverReferenciaNutricionalUseCase,
} from './application/use-cases';
import { MedicionesFactory } from './domain/factories/mediciones.factory';
import { MEDICIONES_REPOSITORY_TOKEN } from './domain/ports/mediciones-repository.port';
import { MedicionesRepository } from './infrastructure/mediciones.repository';
import { MonitoreoPersistenceModule } from './infrastructure/persistence/monitoreo-persistence.module';
import { MedicionesController } from './infrastructure/presentation/controllers/mediciones.controller';
import { MonitoreoController } from './infrastructure/presentation/controllers/monitoreo.controller';

@Module({
  imports: [MonitoreoPersistenceModule, EntrenamientosPersistenceModule, UsuariosPersistenceModule],
  controllers: [MonitoreoController, MedicionesController],
  providers: [
    CalcularReferenciaNutricionalUseCase,
    ObtenerResumenNutricionalUseCase,
    ResolverReferenciaNutricionalUseCase,
    RegistrarConsumoUseCase,
    MonitoreoFacade,
    MedicionesRepository,
    MedicionesFactory,
    {
      provide: MEDICIONES_REPOSITORY_TOKEN,
      useExisting: MedicionesRepository,
    },
    RegistrarMedicionFisicaUseCase,
    ListarUltimasMedicionesDeEntrenadorUseCase,
  ],
  exports: [MEDICIONES_REPOSITORY_TOKEN],
})
export class MonitoreoModule {}
