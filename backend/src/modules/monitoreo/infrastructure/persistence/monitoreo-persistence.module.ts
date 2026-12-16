import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import {
    MedicionFisicaOrmEntity,
    ReferenciaNutricionalOrmEntity,
    RegistroConsumoOrmEntity
} from './entities';
import {
    MEDICIONES_FISICAS_QUERY_TOKEN,
    MEDICIONES_REPOSITORY_TOKEN,
    REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN,
    REGISTROS_CONSUMO_REPOSITORY_TOKEN,
    BOXEADOR_ACCESS_QUERY_TOKEN
} from '../../domain/ports';
import {
    BoxeadorAccessQueryAdapter,
    MedicionesFisicasQueryAdapter,
    MedicionesRepository,
    ReferenciasNutricionalesRepository,
    RegistrosConsumoRepository
} from './repositories';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            MedicionFisicaOrmEntity,
            ReferenciaNutricionalOrmEntity,
            RegistroConsumoOrmEntity
        ])
    ],
    providers: [
        {
            provide: MEDICIONES_REPOSITORY_TOKEN,
            useClass: MedicionesRepository
        },
        {
            provide: MEDICIONES_FISICAS_QUERY_TOKEN,
            useClass: MedicionesFisicasQueryAdapter
        },
        {
            provide: REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN,
            useClass: ReferenciasNutricionalesRepository
        },
        {
            provide: REGISTROS_CONSUMO_REPOSITORY_TOKEN,
            useClass: RegistrosConsumoRepository
        },
        {
            provide: BOXEADOR_ACCESS_QUERY_TOKEN,
            useClass: BoxeadorAccessQueryAdapter
        }
    ],
    exports: [
        TypeOrmModule,
        MEDICIONES_REPOSITORY_TOKEN,
        MEDICIONES_FISICAS_QUERY_TOKEN,
        REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN,
        REGISTROS_CONSUMO_REPOSITORY_TOKEN,
        BOXEADOR_ACCESS_QUERY_TOKEN
    ]
})
export class MonitoreoPersistenceModule {}
