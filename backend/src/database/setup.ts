import { Client } from 'pg';

/**
 * Crea la base de datos si no existe.
 * Uso: npm run db:setup
 *
 * Las credenciales salen SOLO del .env (DB_USERNAME y DB_PASSWORD son obligatorias; no hay valores por defecto).
 * DB_HOST (localhost), DB_PORT (5434) y DB_NAME (EVOBOX) son opcionales.
 */
const PUERTO_POR_DEFECTO = 5434;

function cargarEnv(): void {
  try {
    process.loadEnvFile();
  } catch {
    // Sin archivo .env: se usan las variables ya definidas en el entorno.
  }
}

function variableObligatoria(nombre: string): string {
  const valor = process.env[nombre]?.trim();
  if (!valor) {
    throw new Error(`Falta la variable ${nombre}. Definila en el archivo .env (ver .env.example).`);
  }
  return valor;
}

async function setup(): Promise<void> {
  cargarEnv();

  const user = variableObligatoria('DB_USERNAME');
  const password = variableObligatoria('DB_PASSWORD');
  const dbName = process.env.DB_NAME?.trim() || 'EVOBOX';

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || PUERTO_POR_DEFECTO),
    user,
    password,
    database: 'postgres', // Conectar a la BD por defecto para crear la nueva
  });

  console.log('🔗 Conectando a PostgreSQL...');
  await client.connect();
  try {
    console.log('✅ Conectado correctamente');

    const result = await client.query(`SELECT datname FROM pg_catalog.pg_database WHERE datname = $1`, [dbName]);

    if (result.rows.length === 0) {
      console.log(`📦 Base de datos "${dbName}" no existe. Creándola...`);
      await client.query(`CREATE DATABASE "${dbName.replace(/"/g, '""')}"`);
      console.log(`✅ Base de datos "${dbName}" creada exitosamente`);
    } else {
      console.log(`✅ Base de datos "${dbName}" ya existe`);
    }
  } finally {
    await client.end();
  }

  console.log('\n✅ Setup completado. Ahora puedes iniciar el backend con: npm run start:dev');
}

setup().catch((error: unknown) => {
  console.error('❌ Error durante setup:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
