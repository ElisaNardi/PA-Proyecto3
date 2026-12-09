import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { FechaEstricta } from './fecha-estricta.validator';

class Dto {
    @FechaEstricta({ message: 'fecha inválida' })
    fecha!: unknown;
}

const errores = async (fecha: unknown) =>
    (await validate(plainToInstance(Dto, { fecha }))).flatMap((e) => Object.values(e.constraints ?? {}));

describe('FechaEstricta', () => {
    it.each(['2026-12-09', '2024-02-29', '2000-01-01'])('acepta %s', async (fecha) => {
        await expect(errores(fecha)).resolves.toEqual([]);
    });

    it.each([
        '2026-12-09T10:00:00Z',
        '2026-12-09T00:00:00.000Z',
        '2026-12-09 10:00',
        '2026-12-09T10:00:00+03:00',
        '2026-02-31',
        '2025-02-29',
        '2026-13-01',
        '2026-1-9',
        '20261209',
        '09/12/2026',
        '',
        'hoy',
        ' 2026-12-09',
        '2026-12-09 ',
        20261209,
        null,
    ])('rechaza %p con un único mensaje', async (fecha) => {
        await expect(errores(fecha)).resolves.toEqual(['fecha inválida']);
    });

    it('usa un mensaje por defecto que indica el formato', async () => {
        class Otro { @FechaEstricta() fechaPesaje!: unknown; }
        const lista = await validate(plainToInstance(Otro, { fechaPesaje: '2026-12-09T10:00:00Z' }));
        expect(Object.values(lista[0]?.constraints ?? {})).toEqual(['fechaPesaje debe ser una fecha válida con formato YYYY-MM-DD (sin hora)']);
    });
});
