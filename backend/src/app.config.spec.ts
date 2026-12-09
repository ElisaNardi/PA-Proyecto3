import { Controller, Get, Param, type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';

import { configurarApp } from './app.config';
import { ParseIdPipe } from './shared/pipes';

// Controller mínimo con el mismo patrón que los reales: @Param('id', ParseIdPipe) id: number.
@Controller('sonda')
class SondaController {
  @Get(':id')
  obtener(@Param('id', ParseIdPipe) id: number) {
    return { id, tipo: typeof id };
  }
}

describe('configurarApp (misma configuración que main.ts)', () => {
  let app: INestApplication;
  let servidor: ReturnType<INestApplication['getHttpServer']>;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true })],
      controllers: [SondaController]
    }).compile();
    app = modulo.createNestApplication<NestExpressApplication>();
    configurarApp(app as NestExpressApplication);
    await app.init();
    servidor = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/sonda/2 → 200 con el id como número (el ValidationPipe global no rompe ParseIdPipe)', async () => {
    const respuesta = await request(servidor).get('/api/sonda/2').expect(200);

    expect(respuesta.body).toEqual({ id: 2, tipo: 'number' });
  });

  it('acepta el máximo 2147483647', async () => {
    await request(servidor).get('/api/sonda/2147483647').expect(200);
  });

  it.each([
    ['abc', 'abc'],
    ['0', '0'],
    ['99999999999', '99999999999'],
    ['2147483648', '2147483648'],
    ['1.5', '1.5'],
    ['1e3', '1e3'],
    ['0x10', '0x10'],
    ['+3 (codificado)', '%2B3'],
    ['espacio al inicio', '%203'],
    ['espacio al final', '3%20'],
    ['negativo', '-1']
  ])('GET /api/sonda/%s → 400', async (_nombre, segmento) => {
    const respuesta = await request(servidor).get(`/api/sonda/${segmento}`).expect(400);

    expect(respuesta.body).toMatchObject({ statusCode: 400 });
    expect(typeof respuesta.body.message).toBe('string');
  });

  it('aplica el resto de la configuración: prefijo /api, helmet y sin x-powered-by', async () => {
    await request(servidor).get('/sonda/2').expect(404);

    const respuesta = await request(servidor).get('/api/sonda/2');
    expect(respuesta.headers['x-powered-by']).toBeUndefined();
    expect(respuesta.headers['x-content-type-options']).toBe('nosniff');
  });
});
