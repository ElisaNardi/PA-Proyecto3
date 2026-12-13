import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import { validateEnv } from './config/env.validation';

import { JwtConfigModule } from './shared/infrastructure/security/jwt-config.module';
import { ZonaHorariaModule } from './shared/infrastructure/config/zona-horaria.module';
import { UnitOfWorkModule } from './shared/infrastructure/unit-of-work/unit-of-work.module';

import { AuthModule } from './modules/auth/auth.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { EntrenamientosModule } from './modules/entrenamientos/entrenamientos.module';
import { LesionesModule } from './modules/lesiones/lesiones.module';
import { MonitoreoModule } from './modules/monitoreo/monitoreo.module';
import { EvolucionModule } from './modules/evolucion/evolucion.module';

@Module({
  imports: [

    // Configuración global de la aplicación.
    ConfigModule.forRoot({

      // Permite utilizar ConfigService desde cualquier módulo.
      isGlobal: true,

      // Carga las configuraciones de PostgreSQL y JWT.
      load: [databaseConfig, jwtConfig],

      // Valida las variables antes de iniciar la aplicación.
      validate: validateEnv,
    }),

    // Configuración de la conexión mediante TypeORM.
    TypeOrmModule.forRootAsync({

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({

        // Motor de base de datos.
        type: 'postgres',

        // Datos de conexión.
        host: configService.getOrThrow<string>('database.host'),
        port: configService.getOrThrow<number>('database.port'),
        username: configService.getOrThrow<string>('database.username'),
        password: configService.getOrThrow<string>('database.password'),
        database: configService.getOrThrow<string>('database.name'),

        // Configurar SSL según el ambiente de ejecución.
        // Aiven requiere una conexión segura.
        ssl: configService.get<boolean>('database.ssl')
          ? {
              rejectUnauthorized: true,
              ca: configService.getOrThrow<string>('database.sslCa'),
            }
          : false,

        // Cargar automáticamente las entidades ORM
        // registradas por los distintos módulos.
        autoLoadEntities: true,

        // Sincronización automática del esquema.
        synchronize:

          // Desarrollo: permite sincronizar la base local EVOBOX.
          (process.env.NODE_ENV === 'development' &&
            configService.get<string>('database.name') === 'EVOBOX') ||

          // Testing: permite crear tablas en la base de pruebas.
          (process.env.NODE_ENV === 'test' &&
            process.env.DB_SYNCHRONIZE === 'true'),

      }),
    }),

    // Módulos de infraestructura compartida.
    JwtConfigModule,
    ZonaHorariaModule,
    UnitOfWorkModule,

    // Módulos funcionales del sistema.
    AuthModule,
    UsuariosModule,
    EntrenamientosModule,
    LesionesModule,
    MonitoreoModule,
    EvolucionModule,
  ],
})
export class AppModule {}