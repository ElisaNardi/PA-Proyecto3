import { Module } from '@nestjs/common';
import { MonitoreoModule } from '../monitoreo/monitoreo.module';

import { UsuariosPersistenceModule } from './infrastructure/persistence/usuarios-persistence.module';
import { UsuariosController } from './infrastructure/presentation/controllers';

import { VincularBoxeadorAEntrenadorUseCase, ObtenerBoxeadoresDeEntrenadorUseCase, ObtenerPerfilBoxeadorUseCase, ObtenerPerfilUsuarioUseCase } from './application/use-cases';
import { UsuariosFacade } from './application/facades';
import { BoxeadorFinder } from './application/services';

@Module({
  imports: [
    UsuariosPersistenceModule,
    MonitoreoModule
  ],
  controllers: [
    UsuariosController
  ],
  providers: [
    VincularBoxeadorAEntrenadorUseCase,
    ObtenerBoxeadoresDeEntrenadorUseCase,
    ObtenerPerfilBoxeadorUseCase,
    ObtenerPerfilUsuarioUseCase,
    BoxeadorFinder,
    UsuariosFacade
  ],
  exports: [
    UsuariosPersistenceModule,
    BoxeadorFinder
  ]
})
export class UsuariosModule {}
