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

    it.each(['2026-10-20T10:00:00Z', '2026-10-20T00:00:00.000Z', '2026-10-20 10:00', '2026', '2026-10', '2026-02-31', '2025-02-29'])(
        'rechaza la fecha con hora, incompleta o inexistente %p',
        async (fecha) => {
            await expect(propiedadesConError({ ...valido, fecha })).resolves.toEqual(['fecha']);
        }
    );

    it('el mensaje de fecha inválida indica el formato', async () => {
        const errores = await validate(plainToInstance(RegistrarLesionDto, { ...valido, fecha: '2026' }));
        expect(Object.values(errores[0]?.constraints ?? {})).toEqual(['La fecha debe tener formato YYYY-MM-DD (sin hora)']);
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

    describe('zona (varchar(100)) y descripción (varchar(255))', () => {
        const mensajes = async (plano: object, campo: string) => {
            const errores = await validate(plainToInstance(RegistrarLesionDto, plano));
            return Object.values(errores.find((e) => e.property === campo)?.constraints ?? {});
        };

        it('zona: 100 caracteres OK, 101 rechazado', async () => {
            await expect(propiedadesConError({ ...valido, zona: 'a'.repeat(100) })).resolves.toEqual([]);
            expect(await mensajes({ ...valido, zona: 'a'.repeat(101) }, 'zona')).toEqual(['La zona no puede superar los 100 caracteres']);
        });

        it('descripción: 255 caracteres OK, 256 rechazado', async () => {
            await expect(propiedadesConError({ ...valido, descripcion: 'a'.repeat(255) })).resolves.toEqual([]);
            expect(await mensajes({ ...valido, descripcion: 'a'.repeat(256) }, 'descripcion'))
                .toEqual(['La descripción no puede superar los 255 caracteres']);
        });

        it.each(['zona', 'descripcion'])('%s con solo espacios o tabulaciones es rechazada', async (campo) => {
            await expect(propiedadesConError({ ...valido, [campo]: '    ' })).resolves.toEqual([campo]);
            await expect(propiedadesConError({ ...valido, [campo]: ' \t\n ' })).resolves.toEqual([campo]);
        });

        it('el mensaje de vacío está en español', async () => {
            expect(await mensajes({ ...valido, zona: '   ' }, 'zona')).toEqual(['La zona no puede quedar en blanco']);
        });

        it('hace trim: el espacio sobrante no cuenta para el largo ni se guarda', async () => {
            const dto = plainToInstance(RegistrarLesionDto, { ...valido, zona: `  ${'a'.repeat(100)}  `, descripcion: '  texto  ' });

            expect(dto.zona).toBe('a'.repeat(100));
            expect(dto.descripcion).toBe('texto');
            expect(await validate(dto)).toEqual([]);
        });

        it('el largo cuenta caracteres, no bytes (acentos y ñ)', async () => {
            await expect(propiedadesConError({ ...valido, zona: 'ñ'.repeat(100) })).resolves.toEqual([]);
        });
    });
});
