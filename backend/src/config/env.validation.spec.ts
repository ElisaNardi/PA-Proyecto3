import { validateEnv } from './env.validation';

const secreto = 'a'.repeat(32);

describe('validateEnv', () => {
    it('acepta JWT_SECRET de 32 caracteres o más y conserva el resto de la configuración', () => {
        expect(validateEnv({ JWT_SECRET: secreto, PORT: '3000' })).toMatchObject({ JWT_SECRET: secreto, PORT: '3000' });
    });

    it.each([undefined, '', '   ', 'corto', 'a'.repeat(31)])('rechaza JWT_SECRET %p', (valor) => {
        expect(() => validateEnv({ JWT_SECRET: valor })).toThrow(/JWT_SECRET/);
    });

    describe('APP_TIMEZONE', () => {
        it.each([undefined, '', '   '])('usa America/Argentina/Buenos_Aires por defecto (%p)', (valor) => {
            expect(validateEnv({ JWT_SECRET: secreto, APP_TIMEZONE: valor }).APP_TIMEZONE).toBe('America/Argentina/Buenos_Aires');
        });

        it.each(['UTC', 'Europe/Madrid', 'America/Mexico_City'])('acepta la zona %s', (zona) => {
            expect(validateEnv({ JWT_SECRET: secreto, APP_TIMEZONE: zona }).APP_TIMEZONE).toBe(zona);
        });

        it.each(['Marte/Olympus', 'Buenos Aires', 'GMT+3x'])('rechaza la zona inválida %p con un mensaje claro', (zona) => {
            expect(() => validateEnv({ JWT_SECRET: secreto, APP_TIMEZONE: zona })).toThrow(/APP_TIMEZONE.*zona horaria IANA válida/);
        });
    });
});
