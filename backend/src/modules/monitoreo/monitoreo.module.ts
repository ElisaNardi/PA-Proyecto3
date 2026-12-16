import { Module } from '@nestjs/common';

import { EntrenamientosPersistenceModule } from '../entrenamientos/infrastructure/persistence/entrenamientos-persistence.module';
import { UsuariosPersistenceModule } from '../usuarios/infrastructure/persistence/usuarios-persistence.module';
import { MonitoreoFacade } from './application/facades';
import {
  CalcularReferenciaNutricionalUseCase,
  ListarUltimasMedicionesDeEntrenadorUseCase,
  ObtenerMedicionesUseCase,
  ObtenerResumenNutricionalUseCase,
  RegistrarMedicionFisicaUseCase,
  RegistrarConsumoUseCase,
  ResolverReferenciaNutricionalUseCase,
} from './application/use-cases';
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
    RegistrarMedicionFisicaUseCase,
    ListarUltimasMedicionesDeEntrenadorUseCase,
    ObtenerMedicionesUseCase,
  ],
  exports: [MonitoreoPersistenceModule],
})
export class MonitoreoModule {}
