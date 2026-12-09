import { Module } from '@nestjs/common';

import { MonitoreoModule } from '../monitoreo/monitoreo.module';
import { UsuariosModule } from '../usuarios/usuarios.module';

import { EvolucionController } from './infrastructure/presentation/evolucion.controller';
import { EvolucionPesoController } from './infrastructure/presentation/evolucion-peso.controller';
import { EvolucionLector } from './infrastructure/evolucion.lector';
import { ObtenerEvolucionDePesoUseCase } from './application/use-cases/obtener-evolucion-de-peso.use-case';

import { MEDICIONES_LECTOR_TOKEN, CONSUMOS_LECTOR_TOKEN, ENTRENAMIENTOS_LECTOR_TOKEN } from './domain/ports';

import { EvolucionFacade } from './application/facades';
import { ObtenerEvolucionBoxeadorUseCase } from './application/use-cases';
import { AccesoEvolucionValidator, PeriodoEvolucionResolver } from './application/services';

@Module({
  imports: [
    UsuariosModule,
    MonitoreoModule
  ],
  controllers: [
    EvolucionController,
    EvolucionPesoController
  ],
  providers: [
    ObtenerEvolucionBoxeadorUseCase,
    ObtenerEvolucionDePesoUseCase,
    AccesoEvolucionValidator,
    PeriodoEvolucionResolver,
    EvolucionFacade,
    EvolucionLector,
    { provide: MEDICIONES_LECTOR_TOKEN, useExisting: EvolucionLector },
    { provide: CONSUMOS_LECTOR_TOKEN, useExisting: EvolucionLector },
    { provide: ENTRENAMIENTOS_LECTOR_TOKEN, useExisting: EvolucionLector }
  ]
})
export class EvolucionModule {}
