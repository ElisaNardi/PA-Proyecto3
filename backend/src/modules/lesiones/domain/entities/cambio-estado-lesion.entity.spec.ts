import { EstadoLesion } from "../enums";

import { CambioEstadoLesion } from "./cambio-estado-lesion.entity";

const AHORA = new Date('2026-11-04T15:00:00Z');

describe('CambioEstadoLesion', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(AHORA);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('crear', () => {
        it('sin estado anterior ni fecha usa null y el momento actual, y no tiene id', () => {
            const cambio = CambioEstadoLesion.crear({ estadoNuevo: EstadoLesion.ACTIVA });

            expect(cambio.getId()).toBeNull();
            expect(cambio.getEstadoAnterior()).toBeNull();
            expect(cambio.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
            expect(cambio.getFecha()).toEqual(AHORA);
        });

        it('respeta el estado anterior y la fecha recibidos', () => {
            const fecha = new Date('2026-10-20T10:00:00Z');

            const cambio = CambioEstadoLesion.crear({
                estadoAnterior: EstadoLesion.ACTIVA,
                estadoNuevo: EstadoLesion.RECUPERADA,
                fecha
            });

            expect(cambio.getId()).toBeNull();
            expect(cambio.getEstadoAnterior()).toBe(EstadoLesion.ACTIVA);
            expect(cambio.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
            expect(cambio.getFecha()).toEqual(fecha);
        });
    });

    describe('fecha generada (el cambio de estado no recibe fecha del cliente)', () => {
        it('se genera con el instante actual, que por definición nunca es futuro, también a las 22:00 argentinas', () => {
            const veintidosArgentina = new Date('2026-11-05T01:00:00Z');
            jest.setSystemTime(veintidosArgentina);

            expect(CambioEstadoLesion.crear({ estadoNuevo: EstadoLesion.RECUPERADA }).getFecha()).toEqual(veintidosArgentina);
        });
    });

    describe('reconstruir', () => {
        it('conserva id, estados y fecha persistidos', () => {
            const fecha = new Date('2026-10-25T10:00:00Z');

            const cambio = CambioEstadoLesion.reconstruir({
                id: 9,
                estadoAnterior: EstadoLesion.RECUPERADA,
                estadoActual: EstadoLesion.ACTIVA,
                fecha
            });

            expect(cambio.getId()).toBe(9);
            expect(cambio.getEstadoAnterior()).toBe(EstadoLesion.RECUPERADA);
            expect(cambio.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
            expect(cambio.getFecha()).toEqual(fecha);
        });

        it('acepta un estado anterior null', () => {
            const cambio = CambioEstadoLesion.reconstruir({
                id: 1,
                estadoAnterior: null,
                estadoActual: EstadoLesion.ACTIVA,
                fecha: new Date('2026-10-20T10:00:00Z')
            });

            expect(cambio.getEstadoAnterior()).toBeNull();
        });
    });
});
