import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

/**
 * Script para popular la base de datos con usuarios de prueba
 * Uso: npm run seed
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  try {
    console.log('🌱 Iniciando seed de usuarios...');

    const dataSource = app.get(DataSource);

    // Verificar si ya existen usuarios
    const usuariosExistentes = await dataSource.query('SELECT COUNT(*) as count FROM usuarios');
    if (usuariosExistentes[0].count > 0) {
      console.log('⚠️  Ya existen usuarios en la base de datos. Abortando...');
      await app.close();
      return;
    }

    // Datos de prueba
    const usuariosPrueba = [
      {
        email: 'boxeador@example.com',
        nombre: 'Juan García',
        apellido: 'López',
        rol: 'BOXEADOR',
        sexo: 'MASCULINO',
        fechaNacimiento: new Date('1995-05-15'),
        password: 'password123',
      },
      {
        email: 'entrenador@example.com',
        nombre: 'Carlos',
        apellido: 'Martínez',
        rol: 'ENTRENADOR',
        sexo: 'MASCULINO',
        fechaNacimiento: new Date('1985-03-20'),
        password: 'password123',
      },
      {
        email: 'boxeadora@example.com',
        nombre: 'María',
        apellido: 'González',
        rol: 'BOXEADOR',
        sexo: 'FEMENINO',
        fechaNacimiento: new Date('1998-08-10'),
        password: 'password123',
      },
    ];

    // Insertar usuarios
    for (const usuario of usuariosPrueba) {
      const hashedPassword = await bcrypt.hash(usuario.password, 10);

      await dataSource.query(
        `INSERT INTO usuarios (email, nombre, apellido, rol, sexo, fecha_nacimiento, password, fecha_creacion, fecha_actualizacion)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
        [
          usuario.email,
          usuario.nombre,
          usuario.apellido,
          usuario.rol,
          usuario.sexo,
          usuario.fechaNacimiento,
          hashedPassword,
        ]
      );

      console.log(`✅ Usuario creado: ${usuario.email} (${usuario.rol})`);
    }

    console.log('✅ Seed completado exitosamente');
  } catch (error) {
    console.error('❌ Error durante seed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
