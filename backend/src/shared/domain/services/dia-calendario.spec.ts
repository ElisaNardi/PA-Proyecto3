import { esZonaHorariaValida, hoyEnZona, inicioDeHoy, inicioDelDiaSiguiente, ZONA_HORARIA_POR_DEFECTO } from './dia-calendario';

describe('dia-calendario', () => {
    // 22:00 en Argentina (UTC-3) = 01:00 UTC del día siguiente.
    const veintidosArgentina = new Date('2026-12-10T01:00:00Z');

    it('la zona por defecto es America/Argentina/Buenos_Aires', () => {
        expect(ZONA_HORARIA_POR_DEFECTO).toBe('America/Argentina/Buenos_Aires');
    });

    describe('hoyEnZona', () => {
        it('a las 22:00 argentinas sigue siendo el día argentino, no el UTC', () => {
            expect(hoyEnZona(veintidosArgentina)).toBe('2026-12-09');
            expect(hoyEnZona(veintidosArgentina, 'UTC')).toBe('2026-12-10');
        });

        it('cambia de día a las 00:00 locales (03:00 UTC en Argentina)', () => {
            expect(hoyEnZona(new Date('2026-12-10T02:59:59.999Z'))).toBe('2026-12-09');
            expect(hoyEnZona(new Date('2026-12-10T03:00:00.000Z'))).toBe('2026-12-10');
        });

        it('respeta zonas con otro desfase (adelantadas respecto de UTC)', () => {
            expect(hoyEnZona(new Date('2026-12-09T23:30:00Z'), 'Europe/Madrid')).toBe('2026-12-10');
        });

        it('sin argumentos usa la hora actual y la zona por defecto', () => {
            expect(hoyEnZona()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        });
    });

    describe('inicioDeHoy / inicioDelDiaSiguiente', () => {
        it('devuelven medianoche UTC del día de calendario (como se guardan las fechas)', () => {
            expect(inicioDeHoy(veintidosArgentina)).toEqual(new Date('2026-12-09T00:00:00.000Z'));
            expect(inicioDelDiaSiguiente(veintidosArgentina)).toEqual(new Date('2026-12-10T00:00:00.000Z'));
        });

        it('cruzan bien el fin de mes y de año', () => {
            expect(inicioDelDiaSiguiente(new Date('2026-12-31T20:00:00Z'))).toEqual(new Date('2027-01-01T00:00:00.000Z'));
            expect(inicioDelDiaSiguiente(new Date('2028-02-28T12:00:00Z'))).toEqual(new Date('2028-02-29T00:00:00.000Z'));
        });

        it('con la zona UTC el mismo instante da el día UTC', () => {
            expect(inicioDelDiaSiguiente(veintidosArgentina, 'UTC')).toEqual(new Date('2026-12-11T00:00:00.000Z'));
        });
    });

    describe('esZonaHorariaValida', () => {
        it.each(['UTC', 'America/Argentina/Buenos_Aires', 'Europe/Madrid'])('acepta %s', (zona) => {
            expect(esZonaHorariaValida(zona)).toBe(true);
        });

        it.each(['', 'Marte/Olympus', 'Buenos Aires', 'GMT+3x'])('rechaza %p', (zona) => {
            expect(esZonaHorariaValida(zona)).toBe(false);
        });
    });
});
