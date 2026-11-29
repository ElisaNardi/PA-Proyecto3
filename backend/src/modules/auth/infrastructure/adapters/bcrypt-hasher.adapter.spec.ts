import { BcryptHasher } from "./bcrypt-hasher.adapter";

describe('BcryptHasher', () => {
    const hasher = new BcryptHasher();
    const password = 'secreta123';
    let hash: string;

    beforeAll(async () => {
        hash = await hasher.hashearPassword(password);
    });

    it('el hash no es igual a la password y tiene formato bcrypt', () => {
        expect(hash).not.toBe(password);
        expect(hash).toMatch(/^\$2[aby]\$10\$/);
    });

    it('genera un hash distinto cada vez (salt aleatorio)', async () => {
        await expect(hasher.hashearPassword(password)).resolves.not.toBe(hash);
    });

    it('compara correctamente la password correcta', async () => {
        await expect(hasher.compararPassword(password, hash)).resolves.toBe(true);
    });

    it('rechaza una password incorrecta', async () => {
        await expect(hasher.compararPassword('secreta124', hash)).resolves.toBe(false);
    });
});
