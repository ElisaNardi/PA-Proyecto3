import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { Gravedad } from "../../domain/enums";

import { RegistrarLesionDto } from "./registrar-lesion.dto";

const valido = {
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    fecha: '2026-10-20'
};

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(RegistrarLesionDto, plano));
    return errores.map((e) => e.property);
};

describe('RegistrarLesionDto', () => {
    it('acepta una lesión válida', async () => {
        await expect(propiedadesConError(valido)).resolves.toEqual([]);
    });

    it('acepta una fecha ISO con hora', async () => {
        await expect(propiedadesConError({ ...valido, fecha: '2026-10-20T10:00:00Z' })).resolves.toEqual([]);
    });

    it.each(Object.values(Gravedad))('acepta la gravedad %s', async (gravedad) => {
        await expect(propiedadesConError({ ...valido, gravedad })).resolves.toEqual([]);
    });

    it.each(['CRITICA', 'leve', ''])('rechaza la gravedad %p fuera del enum', async (gravedad) => {
        await expect(propiedadesConError({ ...valido, gravedad })).resolves.toEqual(['gravedad']);
    });

    it.each(['20/10/2026', 'ayer', '', '2026-13-01'])('rechaza la fecha no ISO %p', async (fecha) => {
        await expect(propiedadesConError({ ...valido, fecha })).resolves.toEqual(['fecha']);
    });

    it.each(['zona', 'descripcion'])('rechaza %s vacía', async (campo) => {
        await expect(propiedadesConError({ ...valido, [campo]: '' })).resolves.toEqual([campo]);
    });

    it('rechaza una zona que no es string', async () => {
        await expect(propiedadesConError({ ...valido, zona: 5 })).resolves.toEqual(['zona']);
    });

    it('reporta todos los campos faltantes', async () => {
        await expect(propiedadesConError({})).resolves.toEqual(['zona', 'descripcion', 'gravedad', 'fecha']);
    });
});
