import { NestFactory } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AppModule } from '../../app.module';
import { Rol } from '../../shared/domain/enums';
import { Sexo } from '../../modules/usuarios/domain/enums';
import { RegistrarUsuarioDto } from '../../modules/auth/application/dtos';
import { RegistrarUsuarioUseCase } from '../../modules/auth/application/use-cases';
import { EmailYaRegistradoException } from '../../modules/usuarios/application/exceptions';

/**
 * Crea usuarios de prueba pasando por el mismo flujo que el registro real (DTO validado, email normalizado,
 * bcrypt, factories del dominio, sexo en `boxeadores`). Es idempotente: si el email ya existe, lo saltea.
 *
 * Uso: SEED_PASSWORD=<contraseña de al menos 8 caracteres> npm run seed
 * (SEED_PASSWORD también puede definirse en el .env). Necesita la base ya creada y con las tablas
 * (la app las crea al arrancar con synchronize en desarrollo).
 */
const USUARIOS_PRUEBA = [
  { nombre: 'Juan García', email: 'boxeador@example.com', rol: Rol.BOXEADOR, sexo: Sexo.MASCULINO },
  { nombre: 'Carlos Martínez', email: 'entrenador@example.com', rol: Rol.ENTRENADOR },
  { nombre: 'María González', email: 'boxeadora@example.com', rol: Rol.BOXEADOR, sexo: Sexo.FEMENINO },
];

function cargarEnv(): void {
  try {
    process.loadEnvFile();
  } catch {
    // Sin archivo .env: se usan las variables ya definidas en el entorno.
  }
}

async function bootstrap(): Promise<void> {
  cargarEnv();
  const password = process.env.SEED_PASSWORD;
  if (!password) {
    throw new Error('Falta la variable SEED_PASSWORD (contraseña de los usuarios de prueba). Definila en el .env o en el comando.');
  }

  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  try {
    console.log('🌱 Iniciando seed de usuarios...');
    const registrar = app.get(RegistrarUsuarioUseCase, { strict: false });

    for (const datos of USUARIOS_PRUEBA) {
      // Mismas reglas que el endpoint de registro (largos, email, contraseña, sexo obligatorio para boxeadores).
      const dto = plainToInstance(RegistrarUsuarioDto, { ...datos, password });
      const errores = await validate(dto);
      if (errores.length > 0) {
        const detalle = errores.flatMap((e) => Object.values(e.constraints ?? {})).join('; ');
        throw new Error(`Datos de seed inválidos para ${datos.email}: ${detalle}`);
      }

      try {
        await registrar.execute(dto);
        console.log(`✅ Usuario creado: ${dto.email} (${dto.rol})`);
      } catch (error) {
        if (!(error instanceof EmailYaRegistradoException)) throw error;
        console.log(`⏭️  Ya existe: ${dto.email}`);
      }
    }

    console.log('✅ Seed completado');
  } finally {
    await app.close();
  }
}

bootstrap().catch((error: unknown) => {
  console.error('❌ Error durante seed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
