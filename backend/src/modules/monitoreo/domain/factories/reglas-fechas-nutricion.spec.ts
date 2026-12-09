import { AppErrorCode } from '../../../../shared/exceptions';
import { FechaConsumoFuturaException, FechaPesajeInvalidaException } from '../exceptions';
import { ReferenciasNutricionalesFactory } from './referencias-nutricionales.factory';
import { RegistrosConsumoFactory } from './registros-consumo.factory';

const AHORA = new Date('2026-12-09T15:30:00Z');
const d = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

const consumo = (fecha: Date, ahora: Date = AHORA) => RegistrosConsumoFactory.crear({
    boxeadorId: 7, fecha, caloriasConsumidas: 2000, proteinasConsumidas: 100, carbohidratosConsumidos: 200, grasasConsumidas: 50,
}, ahora);

const referencia = (fechaPesaje: Date, ahora: Date = AHORA) => ReferenciasNutricionalesFactory.calcular({
    objetivoId: 1, pesoActual: 70, pesoObjetivo: 65, fechaInicio: ahora, fechaPesaje,
}, ahora);

describe('Registro de consumo: fecha <= hoy', () => {
    it('acepta la fecha de hoy (aunque sea 00:00 UTC y ya pasó)', () => {
        expect(() => consumo(d('2026-12-09'))).not.toThrow();
    });

    it('acepta fechas pasadas', () => {
        expect(() => consumo(d('2026-12-08'))).not.toThrow();
        expect(() => consumo(d('2020-01-01'))).not.toThrow();
    });

    it('rechaza mañana y fechas lejanas con mensaje claro', () => {
        const rechazo = () => consumo(d('2026-12-10'));

        expect(rechazo).toThrow(FechaConsumoFuturaException);
        expect(rechazo).toThrow(expect.objectContaining({
            code: AppErrorCode.INVALID_INPUT,
            message: 'La fecha del consumo no puede ser posterior a hoy',
        }));
        expect(() => consumo(d('9999-12-31'))).toThrow(FechaConsumoFuturaException);
    });

    describe('"hoy" según la zona horaria (por defecto Argentina, UTC-3)', () => {
        // 22:00 en Argentina = 01:00 UTC del día siguiente.
        const veintidosArgentina = new Date('2026-12-10T01:00:00Z');

        it('consumo: el día argentino de hoy se acepta y el de mañana se rechaza (aunque en UTC sea al revés)', () => {
            expect(() => consumo(d('2026-12-09'), veintidosArgentina)).not.toThrow();
            expect(() => consumo(d('2026-12-10'), veintidosArgentina)).toThrow(FechaConsumoFuturaException);
        });

        it('pesaje: el día argentino de mañana se acepta y el de hoy se rechaza (aunque en UTC sea al revés)', () => {
            expect(() => referencia(d('2026-12-10'), veintidosArgentina)).not.toThrow();
            expect(() => referencia(d('2026-12-09'), veintidosArgentina)).toThrow(FechaPesajeInvalidaException);
        });

        it('el cambio de día ocurre a las 00:00 argentinas (03:00 UTC)', () => {
            const ultimoInstante = new Date('2026-12-10T02:59:59.999Z');
            const medianoche = new Date('2026-12-10T03:00:00.000Z');

            expect(() => consumo(d('2026-12-10'), ultimoInstante)).toThrow(FechaConsumoFuturaException);
            expect(() => consumo(d('2026-12-10'), medianoche)).not.toThrow();
            expect(() => referencia(d('2026-12-10'), ultimoInstante)).not.toThrow();
            expect(() => referencia(d('2026-12-10'), medianoche)).toThrow(FechaPesajeInvalidaException);
        });

        it('con otra zona (UTC) la misma hora da otro resultado', () => {
            const utc = (fecha: string) => RegistrosConsumoFactory.crear({
                boxeadorId: 7, fecha: d(fecha), caloriasConsumidas: 1, proteinasConsumidas: 1, carbohidratosConsumidos: 1, grasasConsumidas: 1,
            }, veintidosArgentina, 'UTC');

            expect(() => utc('2026-12-10')).not.toThrow();
            expect(() => utc('2026-12-11')).toThrow(FechaConsumoFuturaException);
        });
    });

    it('al reconstruir desde la base no se revalida (fecha futura, cantidades fuera de rango)', () => {
        const registro = RegistrosConsumoFactory.reconstruir({
            id: 1, boxeadorId: 7, fecha: d('9999-12-31'),
            caloriasConsumidas: 99999, proteinasConsumidas: -1, carbohidratosConsumidos: 0, grasasConsumidas: 0,
        });

        expect(registro.getFecha()).toEqual(d('9999-12-31'));
        expect(registro.getProteinasConsumidas()).toBe(-1);
    });
});

describe('Referencia nutricional: fechaPesaje > hoy', () => {
    it('acepta mañana y fechas futuras', () => {
        expect(() => referencia(d('2026-12-10'))).not.toThrow();
        expect(() => referencia(d('2027-06-01'))).not.toThrow();
    });

    it.each(['2026-12-09', '2026-12-08', '2020-01-01'])('rechaza hoy o pasada (%s)', (fecha) => {
        const rechazo = () => referencia(d(fecha));

        expect(rechazo).toThrow(FechaPesajeInvalidaException);
        expect(rechazo).toThrow(expect.objectContaining({
            code: AppErrorCode.INVALID_INPUT,
            message: 'La fecha de pesaje debe ser posterior a hoy',
        }));
    });

    it('la fechaPesaje no influye en el cálculo', () => {
        const a = referencia(d('2026-12-10'));
        const b = referencia(d('2030-01-01'));

        expect([a.getCaloriasDiarias(), a.getProteinas(), a.getCarbohidratos(), a.getGrasas()])
            .toEqual([b.getCaloriasDiarias(), b.getProteinas(), b.getCarbohidratos(), b.getGrasas()]);
        expect(a.getCaloriasDiarias()).toBe(1720);
    });

    it('al reconstruir no se revalida la fecha de pesaje ni las cantidades', () => {
        const ref = ReferenciasNutricionalesFactory.reconstruir({
            id: 1, objetivoId: 1, caloriasDiarias: -5, proteinas: 1, carbohidratos: 1, grasas: 1,
            fechaInicio: d('2026-01-01'), fechaFin: null, fechaPesaje: d('2020-01-01'),
        });

        expect(ref.getFechaPesaje()).toEqual(d('2020-01-01'));
        expect(ref.getCaloriasDiarias()).toBe(-5);
    });

    it('crearAjustada conserva la fechaPesaje original aunque ya haya pasado', () => {
        expect(() => ReferenciasNutricionalesFactory.crearAjustada({
            objetivoId: 1, caloriasDiarias: 1900, proteinas: 100, carbohidratos: 200, grasas: 50,
            fechaInicio: AHORA, fechaPesaje: d('2026-11-01'),
        })).not.toThrow();
    });
});
