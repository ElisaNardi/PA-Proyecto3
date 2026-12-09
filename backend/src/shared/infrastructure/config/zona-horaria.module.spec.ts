import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { ZONA_HORARIA_TOKEN } from '../../application/config';
import { validateEnv } from '../../../config/env.validation';

import { ZonaHorariaModule } from './zona-horaria.module';

const crear = async (env: Record<string, string>) => {
    const anterior = { ...process.env };
    Object.assign(process.env, env);
    try {
        const moduleRef = await Test.createTestingModule({
            imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validate: validateEnv }), ZonaHorariaModule],
        }).compile();
        return moduleRef.get<string>(ZONA_HORARIA_TOKEN);
    } finally {
        process.env = anterior;
    }
};

describe('ZonaHorariaModule', () => {
    const base = { JWT_SECRET: 'a'.repeat(32), DB_USERNAME: 'postgres', DB_PASSWORD: 'secreto' };

    it('usa Buenos Aires si APP_TIMEZONE no está definida', async () => {
        delete process.env.APP_TIMEZONE;
        await expect(crear(base)).resolves.toBe('America/Argentina/Buenos_Aires');
    });

    it('usa la zona configurada en APP_TIMEZONE', async () => {
        await expect(crear({ ...base, APP_TIMEZONE: 'Europe/Madrid' })).resolves.toBe('Europe/Madrid');
    });

    it('con una zona inválida la app no arranca', async () => {
        await expect(crear({ ...base, APP_TIMEZONE: 'Marte/Olympus' })).rejects.toThrow(/APP_TIMEZONE/);
    });
});
