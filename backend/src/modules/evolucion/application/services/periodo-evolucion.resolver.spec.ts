import { type IMedicionesLector, type IConsumosLector, type IEntrenamientosLector } from "../../domain/ports";

import { PeriodoInvalidoException } from "../exceptions";

import { PeriodoEvolucionResolver } from "./periodo-evolucion.resolver";

const ZONA = 'America/Argentina/Buenos_Aires';
const ID = 7;
const dia = (s: string) => new Date(`${s}T00:00:00.000Z`);

describe('PeriodoEvolucionResolver', () => {
    let primeraMedicion: jest.Mock;
    let primerConsumo: jest.Mock;
    let primeraRutina: jest.Mock;
    let resolver: PeriodoEvolucionResolver;

    beforeEach(() => {
        // 22:00 en Argentina del 2026-11-04 (= 01:00Z del 2026-11-05).
        jest.useFakeTimers({ now: new Date('2026-11-05T01:00:00Z') });
        primeraMedicion = jest.fn().mockResolvedValue(null);
        primerConsumo = jest.fn().mockResolvedValue(null);
        primeraRutina = jest.fn().mockResolvedValue(null);
        resolver = new PeriodoEvolucionResolver(
            { findFechaPrimeraMedicion: primeraMedicion } as unknown as IMedicionesLector,
            { findFechaPrimerConsumo: primerConsumo } as unknown as IConsumosLector,
            { findFechaPrimeraRutina: primeraRutina } as unknown as IEntrenamientosLector,
            ZONA
        );
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('sin desde', () => {
        it('toma el consumo más antiguo aunque sea anterior a la primera medición (caso del informe)', async () => {
            primeraMedicion.mockResolvedValue(dia('2026-11-04'));
            primerConsumo.mockResolvedValue(dia('2026-11-03'));

            await expect(resolver.resolver(ID, {})).resolves.toEqual({ desde: dia('2026-11-03'), hasta: dia('2026-11-04') });
        });

        it('toma la rutina más antigua si es el registro más viejo', async () => {
            primeraMedicion.mockResolvedValue(dia('2026-10-01'));
            primerConsumo.mockResolvedValue(dia('2026-10-10'));
            primeraRutina.mockResolvedValue(dia('2026-09-15'));

            await expect(resolver.resolver(ID, {})).resolves.toMatchObject({ desde: dia('2026-09-15') });
        });

        it('toma la medición si es la más antigua y no falla con fuentes vacías', async () => {
            primeraMedicion.mockResolvedValue(dia('2026-08-01'));

            await expect(resolver.resolver(ID, {})).resolves.toMatchObject({ desde: dia('2026-08-01') });
        });

        it('ignora la hora de los timestamps: se queda con el día', async () => {
            primerConsumo.mockResolvedValue(new Date('2026-10-20T00:00:00.000Z'));

            await expect(resolver.resolver(ID, {})).resolves.toMatchObject({ desde: dia('2026-10-20') });
        });

        it('sin ningún registro el período es hoy a hoy (respuesta vacía)', async () => {
            await expect(resolver.resolver(ID, {})).resolves.toEqual({ desde: dia('2026-11-04'), hasta: dia('2026-11-04') });
        });

        it('si el registro más antiguo es posterior a hasta, el período arranca en hasta', async () => {
            primeraMedicion.mockResolvedValue(dia('2026-10-30'));

            await expect(resolver.resolver(ID, { hasta: '2026-10-01' })).resolves.toEqual({ desde: dia('2026-10-01'), hasta: dia('2026-10-01') });
        });

        it('consulta las tres fuentes con el id del boxeador', async () => {
            await resolver.resolver(ID, {});

            expect(primeraMedicion).toHaveBeenCalledWith(ID);
            expect(primerConsumo).toHaveBeenCalledWith(ID);
            expect(primeraRutina).toHaveBeenCalledWith(ID);
        });
    });

    describe('sin hasta', () => {
        it('es hoy en la zona horaria configurada (22:00 argentinas = ya es mañana en UTC)', async () => {
            const { hasta } = await resolver.resolver(ID, { desde: '2026-10-01' });

            expect(hasta).toEqual(dia('2026-11-04'));
        });

        it('cambia de día a las 00:00 argentinas', async () => {
            jest.setSystemTime(new Date('2026-11-05T03:00:00Z'));

            const { hasta } = await resolver.resolver(ID, { desde: '2026-10-01' });

            expect(hasta).toEqual(dia('2026-11-05'));
        });
    });

    describe('con desde y/o hasta explícitos', () => {
        it('los respeta y no consulta las fechas más antiguas', async () => {
            await expect(resolver.resolver(ID, { desde: '2026-09-01', hasta: '2026-10-26' }))
                .resolves.toEqual({ desde: dia('2026-09-01'), hasta: dia('2026-10-26') });
            expect(primeraMedicion).not.toHaveBeenCalled();
        });

        it('acepta desde igual a hasta', async () => {
            await expect(resolver.resolver(ID, { desde: '2026-10-26', hasta: '2026-10-26' }))
                .resolves.toEqual({ desde: dia('2026-10-26'), hasta: dia('2026-10-26') });
        });

        it('desde posterior a hasta lanza PeriodoInvalidoException', async () => {
            await expect(resolver.resolver(ID, { desde: '2026-10-27', hasta: '2026-10-26' })).rejects.toBeInstanceOf(PeriodoInvalidoException);
        });

        it('desde posterior a hoy (sin hasta) lanza PeriodoInvalidoException', async () => {
            await expect(resolver.resolver(ID, { desde: '2026-11-05' })).rejects.toBeInstanceOf(PeriodoInvalidoException);
        });
    });
});
