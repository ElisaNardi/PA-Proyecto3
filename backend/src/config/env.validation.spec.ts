import { validateEnv } from './env.validation';

describe('validateEnv', () => {
    it('acepta JWT_SECRET de 32 caracteres o más', () => {
        const config = { JWT_SECRET: 'a'.repeat(32) };
        expect(validateEnv(config)).toBe(config);
    });

    it.each([undefined, '', '   ', 'corto', 'a'.repeat(31)])('rechaza JWT_SECRET %p', (valor) => {
        expect(() => validateEnv({ JWT_SECRET: valor })).toThrow(/JWT_SECRET/);
    });
});
