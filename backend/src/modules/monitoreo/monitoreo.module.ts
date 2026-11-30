import { Module } from '@nestjs/common';
import { MonitoreoPersistenceModule } from './infrastructure/persistence/monitoreo-persistence.module';
import { MedicionesController } from './infrastructure/presentation/controllers/mediciones.controller';
import { MedicionesRepository } from './infrastructure/mediciones.repository';
import { MedicionesFactory } from './domain/factories/mediciones.factory';

@Module({
  imports: [MonitoreoPersistenceModule],
  controllers: [MedicionesController],
  providers: [MedicionesRepository, MedicionesFactory],
})
export class MonitoreoModule {}
