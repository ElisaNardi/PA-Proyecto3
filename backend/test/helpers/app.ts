import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';

import { AppModule } from '../../src/app.module';
import { configurarApp } from '../../src/app.config';

export interface AppE2E {
  app: INestApplication;
  /** Servidor HTTP para supertest. */
  http: ReturnType<INestApplication['getHttpServer']>;
  dataSource: DataSource;
}

/** Levanta el AppModule real con la misma configuración HTTP que main.ts (configurarApp). */
export async function crearAppE2E(): Promise<AppE2E> {
  const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = modulo.createNestApplication<NestExpressApplication>();
  configurarApp(app);
  await app.init();
  return { app, http: app.getHttpServer(), dataSource: app.get(DataSource) };
}

/** Vacía todas las tablas y reinicia los ids: cada suite parte de una base limpia. */
export async function limpiarBase(dataSource: DataSource): Promise<void> {
  const tablas = await dataSource.query<{ tablename: string }[]>(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
  );
  if (tablas.length === 0) return;
  const lista = tablas.map((t) => `"${t.tablename}"`).join(', ');
  await dataSource.query(`TRUNCATE TABLE ${lista} RESTART IDENTITY CASCADE`);
}
