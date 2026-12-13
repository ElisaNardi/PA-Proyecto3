import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module';

// Inicializar las tablas de una base de datos nueva.
async function bootstrap(): Promise<void> {

    // Crear el contexto de NestJS sin levantar
    // un servidor HTTP.
    const app = await NestFactory.createApplicationContext(
        AppModule
    );

    try {

        // Obtener la conexión de TypeORM que ya está
        // configurada en app.module.ts.
        const dataSource = app.get(DataSource);

        console.log('Verificando esquema de la base de datos...');

        // Verificar que no existan tablas de aplicación.
        // Evita sincronizar accidentalmente una base existente.
        const tablas = await dataSource.query(`
            SELECT tablename
            FROM pg_tables
            WHERE schemaname = current_schema()
        `);

        if (tablas.length > 0) {
            throw new Error(
                'La base ya contiene tablas. No se permite inicializar nuevamente el esquema.'
            );
        }

        // Crear las tablas a partir de las entidades ORM.
        await dataSource.synchronize(false);

        console.log('Tablas creadas correctamente.');

    } finally {

        // Cerrar la conexión y el contexto de NestJS.
        await app.close();

    }
}

// Ejecutar el script y gestionar posibles errores.
bootstrap().catch((error: unknown) => {

    console.error('Error al inicializar el esquema:', error);

    process.exitCode = 1;

});