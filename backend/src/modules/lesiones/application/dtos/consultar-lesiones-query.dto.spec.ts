import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { EstadoLesion } from "../../domain/enums";

import { ConsultarLesionesQueryDto } from "./consultar-lesiones-query.dto";

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(ConsultarLesionesQueryDto, plano));
    return errores.map((e) => e.property);
};

describe('ConsultarLesionesQueryDto', () => {
    it('acepta la query sin filtro de estado', async () => {
        await expect(propiedadesConError({})).resolves.toEqual([]);
    });

    it.each(Object.values(EstadoLesion))('acepta el filtro %s', async (estado) => {
        await expect(propiedadesConError({ estado })).resolves.toEqual([]);
    });

    it.each(['CURADA', 'activa', ''])('rechaza el filtro %p fuera del enum', async (estado) => {
        await expect(propiedadesConError({ estado })).resolves.toEqual(['estado']);
    });
});
