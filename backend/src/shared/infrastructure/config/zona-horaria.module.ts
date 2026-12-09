import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ZONA_HORARIA_TOKEN } from '../../application/config';
import { ZONA_HORARIA_POR_DEFECTO } from '../../domain/services/dia-calendario';

@Global()
@Module({
    providers: [
        {
            provide: ZONA_HORARIA_TOKEN,
            inject: [ConfigService],
            useFactory: (config: ConfigService) => config.get<string>('APP_TIMEZONE', ZONA_HORARIA_POR_DEFECTO)
        }
    ],
    exports: [ZONA_HORARIA_TOKEN]
})
export class ZonaHorariaModule {}
