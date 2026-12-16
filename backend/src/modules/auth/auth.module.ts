import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

import { UsuariosPersistenceModule } from '../usuarios/infrastructure/persistence/usuarios-persistence.module';

import { GENERADOR_TOKEN_TOKEN, HASHER_TOKEN } from './application/ports';
import { AuthFacade } from './application/facades';
import { AutenticarUsuarioUseCase, RegistrarUsuarioUseCase } from './application/use-cases';

import { AuthController } from './infrastructure/presentation';
import { BcryptHasher, JwtGeneradorToken } from './infrastructure/adapters';
import { AUTH_THROTTLE_LIMIT_POR_DEFECTO, authThrottlerOptions } from './infrastructure/throttling/auth-throttler.config';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        authThrottlerOptions(config.get<number>('AUTH_THROTTLE_LIMIT', AUTH_THROTTLE_LIMIT_POR_DEFECTO))
    }),
    UsuariosPersistenceModule
  ],
  controllers: [
    AuthController
  ],
  providers: [
    RegistrarUsuarioUseCase,
    AutenticarUsuarioUseCase,
    AuthFacade,
    {
      provide: HASHER_TOKEN,
      useClass: BcryptHasher
    },
    {
      provide: GENERADOR_TOKEN_TOKEN,
      useClass: JwtGeneradorToken
    }
  ],
  exports: [
    HASHER_TOKEN
  ]
})
export class AuthModule {}
