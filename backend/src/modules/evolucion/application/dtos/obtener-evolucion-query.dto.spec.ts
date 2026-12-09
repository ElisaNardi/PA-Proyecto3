import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { ObtenerEvolucionQueryDto } from "./obtener-evolucion-query.dto";

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(ObtenerEvolucionQueryDto, plano));
    return errores.map((e) => e.property);
};

describe('ObtenerEvolucionQueryDto', () => {
    it.each([{}, { desde: '2026-09-01' }, { hasta: '2026-10-26' }, { desde: '2026-09-01', hasta: '2026-10-26' }])('acepta %p', async (plano) => {
        await expect(propiedadesConError(plano)).resolves.toEqual([]);
    });

    it.each(['2026-10-26T10:00:00Z', '2026-10-26T00:00:00.000Z', '2026-10-26 10:00', '2026', '2026-02-31', '26/10/2026', ''])(
        'rechaza desde y hasta con hora, incompletos o inexistentes: %p',
        async (valor) => {
            await expect(propiedadesConError({ desde: valor })).resolves.toEqual(['desde']);
            await expect(propiedadesConError({ hasta: valor })).resolves.toEqual(['hasta']);
        }
    );
});
