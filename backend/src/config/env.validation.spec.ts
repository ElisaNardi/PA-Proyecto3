import { validateEnv } from './env.validation';

const secreto = 'a'.repeat(32);
const base = { JWT_SECRET: secreto, DB_USERNAME: 'postgres', DB_PASSWORD: 'clave' };

describe('validateEnv', () => {
    it('acepta JWT_SECRET de 32 caracteres o más y conserva el resto de la configuración', () => {
        expect(validateEnv({ ...base, PORT: '3000' })).toMatchObject({ JWT_SECRET: secreto, PORT: '3000' });
    });

    it.each([undefined, '', '   ', 'corto', 'a'.repeat(31)])('rechaza JWT_SECRET %p', (valor) => {
        expect(() => validateEnv({ ...base, JWT_SECRET: valor })).toThrow(/JWT_SECRET/);
    });

    describe.each(['DB_USERNAME', 'DB_PASSWORD'])('%s', (nombre) => {
        it.each([undefined, '', '   ', 5])('es obligatoria: rechaza %p con un mensaje claro', (valor) => {
            expect(() => validateEnv({ ...base, [nombre]: valor })).toThrow(
                `Configuración inválida: ${nombre} es obligatorio y no puede estar vacío. Definilo en el archivo .env.`
            );
        });

        it('acepta un valor definido', () => {
            expect(validateEnv({ ...base, [nombre]: 'x' })).toMatchObject({ [nombre]: 'x' });
        });
    });

    describe('APP_TIMEZONE', () => {
        it.each([undefined, '', '   '])('usa America/Argentina/Buenos_Aires por defecto (%p)', (valor) => {
            expect(validateEnv({ ...base, APP_TIMEZONE: valor }).APP_TIMEZONE).toBe('America/Argentina/Buenos_Aires');
        });

        it.each(['UTC', 'Europe/Madrid', 'America/Mexico_City'])('acepta la zona %s', (zona) => {
            expect(validateEnv({ ...base, APP_TIMEZONE: zona }).APP_TIMEZONE).toBe(zona);
        });

        it.each(['Marte/Olympus', 'Buenos Aires', 'GMT+3x'])('rechaza la zona inválida %p con un mensaje claro', (zona) => {
            expect(() => validateEnv({ ...base, APP_TIMEZONE: zona })).toThrow(/APP_TIMEZONE.*zona horaria IANA válida/);
        });
    });

    describe('AUTH_THROTTLE_LIMIT', () => {
        it.each([undefined, '', '   '])('usa 10 por defecto (%p)', (valor) => {
            expect(validateEnv({ ...base, AUTH_THROTTLE_LIMIT: valor }).AUTH_THROTTLE_LIMIT).toBe(10);
        });

        it.each([['5', 5], ['1000', 1000], [20, 20]])('acepta %p', (valor, esperado) => {
            expect(validateEnv({ ...base, AUTH_THROTTLE_LIMIT: valor }).AUTH_THROTTLE_LIMIT).toBe(esperado);
        });

        it.each(['0', '-1', '1.5', 'abc', '1e3x'])('rechaza %p con un mensaje claro', (valor) => {
            expect(() => validateEnv({ ...base, AUTH_THROTTLE_LIMIT: valor })).toThrow(/AUTH_THROTTLE_LIMIT.*entero mayor o igual a 1/);
        });
    });
});
