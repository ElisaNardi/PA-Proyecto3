import { Module } from '@nestjs/common';
import { MonitoreoPersistenceModule } from './infrastructure/persistence/monitoreo-persistence.module';
import { MedicionesController } from './infrastructure/presentation/controllers/mediciones.controller';
import { MedicionesRepository } from './infrastructure/mediciones.repository';
import { MedicionesFactory } from './domain/factories/mediciones.factory';
import { MEDICIONES_REPOSITORY_TOKEN } from './domain/ports/mediciones-repository.port';
import { UsuariosPersistenceModule } from '../usuarios/infrastructure/persistence/usuarios-persistence.module';
import { RegistrarMedicionFisicaUseCase } from './application/use-cases/registrar-medicion-fisica.use-case';
import { ListarUltimasMedicionesDeEntrenadorUseCase } from './application/use-cases/listar-ultimas-mediciones-de-entrenador.use-case';

@Module({
  imports: [MonitoreoPersistenceModule, UsuariosPersistenceModule],
  controllers: [MedicionesController],
  providers: [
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
