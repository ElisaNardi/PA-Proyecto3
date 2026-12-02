import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { EjercicioOrmEntity, EntrenamientoOrmEntity, ObjetivoOrmEntity, RutinaOrmEntity, SugerenciaOrmEntity } from "./entities";
import { OBJETIVOS_QUERY_TOKEN } from '../../domain/ports';
import { ObjetivosQueryAdapter } from './repositories';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            EjercicioOrmEntity,
            EntrenamientoOrmEntity,
            ObjetivoOrmEntity,
            RutinaOrmEntity,
            SugerenciaOrmEntity
        ])
    ],
    providers: [
        {
            provide: OBJETIVOS_QUERY_TOKEN,
            useClass: ObjetivosQueryAdapter
        }
    ],
    exports: [
        TypeOrmModule,
        OBJETIVOS_QUERY_TOKEN
    ]
})
export class EntrenamientosPersistenceModule {}
