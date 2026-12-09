import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';

export default async function globalTeardown(): Promise<void> {
  const contenedor = (globalThis as { __CONTENEDOR_E2E__?: StartedPostgreSqlContainer }).__CONTENEDOR_E2E__;
  await contenedor?.stop();
}
