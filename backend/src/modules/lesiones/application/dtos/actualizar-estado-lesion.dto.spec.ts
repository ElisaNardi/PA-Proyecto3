import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { EstadoLesion } from "../../domain/enums";

import { ActualizarEstadoLesionDto } from "./actualizar-estado-lesion.dto";

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(ActualizarEstadoLesionDto, plano));
    return errores.map((e) => e.property);
};

describe('ActualizarEstadoLesionDto', () => {
    it.each(Object.values(EstadoLesion))('acepta el estado %s', async (estado) => {
        await expect(propiedadesConError({ estado })).resolves.toEqual([]);
    });

    it.each([{ estado: 'CURADA' }, { estado: 'activa' }, { estado: '' }, {}])('rechaza %p', async (plano) => {
        await expect(propiedadesConError(plano)).resolves.toEqual(['estado']);
    });
});
