//Registro de las clases para que Nest pueda conectarlas
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {EjercicioOrmEntity, EntrenamientoOrmEntity, ObjetivoOrmEntity, RutinaOrmEntity, SugerenciaOrmEntity } from './entities';
import { ENTRENAMIENTOS_REPOSITORY_TOKEN} from '../../domain/ports/entrenamientos-repository.port';
import { EntrenamientosRepository} from './repositories/entrenamientos-repository.adapter';
import { OBJETIVOS_QUERY_TOKEN, SUGERENCIAS_REPOSITORY_TOKEN } from '../../domain/ports';
import { ObjetivosQueryAdapter, SugerenciasRepository } from './repositories';

@Module({
    imports: [
        TypeOrmModule.forFeature([  EjercicioOrmEntity, EntrenamientoOrmEntity, ObjetivoOrmEntity, RutinaOrmEntity, SugerenciaOrmEntity])
    ], //forFeature() -> Registra las entidades y repositorios ORM que utiliza un módulo
    providers: [
        {
            provide: ENTRENAMIENTOS_REPOSITORY_TOKEN,
            useClass: EntrenamientosRepository
        },
        {
            provide: OBJETIVOS_QUERY_TOKEN,
            useClass: ObjetivosQueryAdapter
        },
        {
            provide: SUGERENCIAS_REPOSITORY_TOKEN,
            useClass: SugerenciasRepository
        }
    ],
    exports: [
        TypeOrmModule,
        ENTRENAMIENTOS_REPOSITORY_TOKEN,
        OBJETIVOS_QUERY_TOKEN,
        SUGERENCIAS_REPOSITORY_TOKEN
    ]
})
export class EntrenamientosPersistenceModule {}
