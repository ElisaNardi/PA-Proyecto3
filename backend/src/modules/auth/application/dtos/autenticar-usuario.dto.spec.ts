import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { AutenticarUsuarioDto } from "./autenticar-usuario.dto";

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(AutenticarUsuarioDto, plano));
    return errores.map((e) => e.property);
};

describe('AutenticarUsuarioDto', () => {
    it('acepta email y password', async () => {
        await expect(propiedadesConError({ email: 'juan@evobox.com', password: 'x' })).resolves.toEqual([]);
    });

    it('rechaza un email inválido', async () => {
        await expect(propiedadesConError({ email: 'juan', password: 'secreta123' })).resolves.toEqual(['email']);
    });

    it('rechaza una password vacía', async () => {
        await expect(propiedadesConError({ email: 'juan@evobox.com', password: '' })).resolves.toEqual(['password']);
    });

    it('rechaza campos faltantes', async () => {
        await expect(propiedadesConError({})).resolves.toEqual(['email', 'password']);
    });
});
