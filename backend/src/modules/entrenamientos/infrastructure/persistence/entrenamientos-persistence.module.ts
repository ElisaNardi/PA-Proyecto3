//Registro de las clases para que Nest pueda conectarlas
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {EjercicioOrmEntity, EntrenamientoOrmEntity, ObjetivoOrmEntity, RutinaOrmEntity, SugerenciaOrmEntity } from './entities';
import { ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientosRepository} from './repositories/entrenamientos-repository.adapter';

@Module({
    imports: [
        TypeOrmModule.forFeature([  EjercicioOrmEntity, EntrenamientoOrmEntity, ObjetivoOrmEntity, RutinaOrmEntity, SugerenciaOrmEntity])
    ], //forFeature() -> Registra las entidades y repositorios ORM que utiliza un módulo
    providers: [
        {
            provide: ENTRENAMIENTOS_REPOSITORY_TOKEN,
            useClass: EntrenamientosRepository
        }
    ],
    exports: [
        TypeOrmModule,
        ENTRENAMIENTOS_REPOSITORY_TOKEN
    ]
})
export class EntrenamientosPersistenceModule {}
