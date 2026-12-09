import { PostgreSqlContainer } from '@testcontainers/postgresql';

// Misma versión que docker-compose.yml.
const IMAGEN_POSTGRES = 'postgres:18-alpine';

export default async function globalSetup(): Promise<void> {
  try {
    const contenedor = await new PostgreSqlContainer(IMAGEN_POSTGRES)
      .withDatabase('evobox_test')
      .withUsername('evobox_test')
      .withPassword('evobox_test')
      .start();

    // Los workers de jest heredan estas variables; global-teardown destruye el contenedor.
    process.env.DB_HOST = contenedor.getHost();
    process.env.DB_PORT = String(contenedor.getPort());
    (globalThis as { __CONTENEDOR_E2E__?: unknown }).__CONTENEDOR_E2E__ = contenedor;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    throw new Error(
      'No se pudo iniciar la base de datos de los tests e2e (Postgres en un contenedor). ' +
        'Verificá que Docker esté instalado y corriendo (por ejemplo: `docker ps`).\n' +
        `Detalle: ${detalle}`,
    );
  }
}
