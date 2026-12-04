import { Module } from '@nestjs/common';

import { EntrenamientosPersistenceModule } from '../entrenamientos/infrastructure/persistence/entrenamientos-persistence.module';
import { MonitoreoModule } from '../monitoreo/monitoreo.module';
import { MonitoreoPersistenceModule } from '../monitoreo/infrastructure/persistence/monitoreo-persistence.module';
import { UsuariosModule } from '../usuarios/usuarios.module';

import { EvolucionController } from './infrastructure/presentation/evolucion.controller';
import { ConsumosLector, EntrenamientosLector, MedicionesLector } from './infrastructure/lectores';

import { MEDICIONES_LECTOR_TOKEN, CONSUMOS_LECTOR_TOKEN, ENTRENAMIENTOS_LECTOR_TOKEN } from './domain/ports';

import { EvolucionFacade } from './application/facades';
import { ObtenerEvolucionBoxeadorUseCase } from './application/use-cases';
import { AccesoEvolucionValidator } from './application/services';

@Module({
  imports: [
    UsuariosModule,
    MonitoreoModule,
    MonitoreoPersistenceModule,
    EntrenamientosPersistenceModule
  ],
  controllers: [
    EvolucionController
  ],
  providers: [
    ObtenerEvolucionBoxeadorUseCase,
    AccesoEvolucionValidator,
    EvolucionFacade,
    // Adaptadores que responden los puertos de Evolución con los datos reales de Monitoreo y Entrenamientos.
    MedicionesLector,
    ConsumosLector,
    EntrenamientosLector,
    { provide: MEDICIONES_LECTOR_TOKEN, useExisting: MedicionesLector },
    { provide: CONSUMOS_LECTOR_TOKEN, useExisting: ConsumosLector },
    { provide: ENTRENAMIENTOS_LECTOR_TOKEN, useExisting: EntrenamientosLector }
  ]
})
export class EvolucionModule {}
