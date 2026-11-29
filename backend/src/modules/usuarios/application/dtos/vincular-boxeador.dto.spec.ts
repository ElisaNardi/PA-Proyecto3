import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { VincularBoxeadorDto } from "./vincular-boxeador.dto";

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(VincularBoxeadorDto, plano));
    return errores.map((e) => e.property);
};

describe('VincularBoxeadorDto', () => {
    it('acepta un email válido', async () => {
        await expect(propiedadesConError({ email: 'juan@evobox.com' })).resolves.toEqual([]);
    });

    it.each([{ email: 'juan' }, { email: '' }, { email: 123 }, {}])('rechaza %p', async (plano) => {
        await expect(propiedadesConError(plano)).resolves.toEqual(['email']);
    });
});
