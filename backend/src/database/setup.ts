import { Client } from 'pg';

/**
 * Script para verificar y crear la base de datos si no existe
 * Uso: npx ts-node src/database/setup.ts
 */
async function setup() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'trini123',
    database: 'postgres', // Conectar a BD por defecto para crear la nueva
  });

  try {
    console.log('🔗 Conectando a PostgreSQL...');
    await client.connect();
    console.log('✅ Conectado correctamente');

    const dbName = process.env.DB_NAME || 'EVOBOX';

    // Verificar si la BD existe
    const result = await client.query(
      `SELECT datname FROM pg_catalog.pg_database WHERE datname = $1`,
      [dbName]
    );

    if (result.rows.length === 0) {
      console.log(`📦 Base de datos "${dbName}" no existe. Creándola...`);
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`✅ Base de datos "${dbName}" creada exitosamente`);
    } else {
      console.log(`✅ Base de datos "${dbName}" ya existe`);
    }

    await client.end();
    console.log('\n✅ Setup completado. Ahora puedes iniciar el backend con: npm run start:dev');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante setup:', error);
    await client.end();
    process.exit(1);
  }
}

setup();
