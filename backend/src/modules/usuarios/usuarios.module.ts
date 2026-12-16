import { Module } from '@nestjs/common';
import { MonitoreoPersistenceModule } from '../monitoreo/infrastructure/persistence/monitoreo-persistence.module';

import { UsuariosPersistenceModule } from './infrastructure/persistence/usuarios-persistence.module';
import { UsuariosController } from './infrastructure/presentation/controllers';

import { VincularBoxeadorAEntrenadorUseCase, ObtenerBoxeadoresDeEntrenadorUseCase, ObtenerPerfilBoxeadorUseCase, ObtenerPerfilUsuarioUseCase, ActualizarPerfilUseCase } from './application/use-cases';
import { UsuariosFacade } from './application/facades';
import { BoxeadorFinder } from './application/services';

@Module({
  imports: [
    UsuariosPersistenceModule,
    MonitoreoPersistenceModule
  ],
  controllers: [
    UsuariosController
  ],
  providers: [
    VincularBoxeadorAEntrenadorUseCase,
    ObtenerBoxeadoresDeEntrenadorUseCase,
    ObtenerPerfilBoxeadorUseCase,
    ObtenerPerfilUsuarioUseCase,
    ActualizarPerfilUseCase,
    BoxeadorFinder,
    UsuariosFacade
  ],
  exports: [
    UsuariosPersistenceModule,
    BoxeadorFinder
  ]
})
export class UsuariosModule {}
