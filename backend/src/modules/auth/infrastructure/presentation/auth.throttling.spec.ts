import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';

import { AppExceptionFilter } from '../../../../shared/filters';

import { AuthFacade } from '../../application/facades';
import { AuthController } from './auth.controller';
import { AUTH_THROTTLER_OPTIONS } from '../throttling/auth-throttler.config';

describe('AuthController (rate limiting)', () => {
    let app: INestApplication;
    const facade = { registrar: jest.fn(), login: jest.fn().mockResolvedValue({ ok: true }) };

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [ThrottlerModule.forRoot(AUTH_THROTTLER_OPTIONS)],
            controllers: [AuthController],
            providers: [{ provide: AuthFacade, useValue: facade }]
        }).compile();
        app = moduleRef.createNestApplication();
        app.useGlobalFilters(new AppExceptionFilter());
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it('responde 429 con {message, statusCode} en español tras superar 10 intentos por minuto', async () => {
        for (let i = 0; i < 10; i++) {
            await request(app.getHttpServer()).post('/auth/login').send({}).expect(200);
        }

        const respuesta = await request(app.getHttpServer()).post('/auth/login').send({}).expect(429);

        expect(respuesta.body).toEqual({
            message: 'Demasiados intentos. Probá de nuevo en un minuto.',
            statusCode: 429
        });
    });
});
