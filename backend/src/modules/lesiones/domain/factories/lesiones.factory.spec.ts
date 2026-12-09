import { EstadoLesion, Gravedad } from "../enums";
import { AppErrorCode } from "../../../../shared/exceptions";

import { FechaLesionFuturaException, FechaLesionMuyAntiguaException } from "../exceptions";
import { CrearLesionInput } from "../inputs";

import { LesionesFactory } from "./lesiones.factory";

const AHORA = new Date('2026-11-04T15:00:00Z');

const crearInput = (fecha: Date): CrearLesionInput => ({
    boxeadorId: 7,
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    fecha
});

describe('LesionesFactory', () => {
    beforeEach(() => {
        jest.useFakeTimers({ now: AHORA });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('crear', () => {
        it('el primer cambio lleva la fecha de la lesión, sin estado anterior y ACTIVA', () => {
            const fecha = new Date('2026-10-20');

            const lesion = LesionesFactory.crear(crearInput(fecha));

            const cambios = lesion.getCambiosEstado();
            expect(cambios).toHaveLength(1);
            expect(cambios[0].getFecha()).toEqual(fecha);
            expect(cambios[0].getEstadoAnterior()).toBeNull();
            expect(cambios[0].getEstadoActual()).toBe(EstadoLesion.ACTIVA);
            expect(lesion.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        });

        it('rechaza una fecha futura', () => {
            const manana = new Date('2026-11-05');

            expect(() => LesionesFactory.crear(crearInput(manana))).toThrow(FechaLesionFuturaException);
            expect(() => LesionesFactory.crear(crearInput(manana))).toThrow('La fecha de la lesión no puede ser futura');
        });

        it('rechaza una fecha anterior a 30 años desde hoy y acepta el límite exacto', () => {
            // Hoy (Argentina) es 2026-11-04 → el límite inferior es 1996-11-04.
            expect(() => LesionesFactory.crear(crearInput(new Date('1996-11-04')))).not.toThrow();

            const rechazo = () => LesionesFactory.crear(crearInput(new Date('1996-11-03')));
            expect(rechazo).toThrow(FechaLesionMuyAntiguaException);
            expect(rechazo).toThrow(expect.objectContaining({
                code: AppErrorCode.INVALID_INPUT,
                message: 'La fecha de la lesión no puede ser anterior a 30 años desde hoy'
            }));
            expect(() => LesionesFactory.crear(crearInput(new Date('1900-01-01')))).toThrow(FechaLesionMuyAntiguaException);
        });

        describe('"hoy" según la zona horaria (22:00 en Argentina = 01:00 UTC del día siguiente)', () => {
            const veintidosArgentina = new Date('2026-11-05T01:00:00Z');

            it('acepta la fecha de hoy argentina y rechaza la de mañana (aunque en UTC sea al revés)', () => {
                expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-04')), veintidosArgentina)).not.toThrow();
                expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-05')), veintidosArgentina)).toThrow(FechaLesionFuturaException);
            });

            it('el cambio de día ocurre a las 00:00 argentinas (03:00 UTC)', () => {
                expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-05')), new Date('2026-11-05T02:59:59.999Z')))
                    .toThrow(FechaLesionFuturaException);
                expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-05')), new Date('2026-11-05T03:00:00.000Z')))
                    .not.toThrow();
            });

            it('el límite inferior también se calcula con el día de la zona', () => {
                const hoyArgentina = new Date('2026-11-05T01:00:00Z');
                expect(() => LesionesFactory.crear(crearInput(new Date('1996-11-04')), hoyArgentina)).not.toThrow();
                expect(() => LesionesFactory.crear(crearInput(new Date('1996-11-03')), hoyArgentina)).toThrow(FechaLesionMuyAntiguaException);
            });

            it('con otra zona (UTC) el mismo instante da otro "hoy"', () => {
                expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-05')), veintidosArgentina, 'UTC')).not.toThrow();
                expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-06')), veintidosArgentina, 'UTC')).toThrow(FechaLesionFuturaException);
            });
        });

        it('acepta la fecha de hoy y el momento actual', () => {
            expect(() => LesionesFactory.crear(crearInput(new Date('2026-11-04')))).not.toThrow();
            expect(() => LesionesFactory.crear(crearInput(new Date(AHORA)))).not.toThrow();
        });
    });

    describe('reconstruir', () => {
        it('acepta una fecha futura', () => {
            const futura = new Date('2027-01-01');

            const lesion = LesionesFactory.reconstruir({
                id: 5,
                boxeadorId: 7,
                zona: 'HOMBRO',
                descripcion: 'Molestia al levantar el brazo',
                gravedad: Gravedad.MODERADA,
                fecha: futura,
                cambiosEstado: [{ id: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: futura }]
            });

            expect(lesion.getFecha()).toEqual(futura);
            expect(lesion.getCambiosEstado()[0].getFecha()).toEqual(futura);
        });

        it('no revalida: acepta una fecha anterior al límite y textos más largos que la columna', () => {
            const antigua = new Date('1900-01-01');

            const lesion = LesionesFactory.reconstruir({
                id: 5,
                boxeadorId: 7,
                zona: 'z'.repeat(500),
                descripcion: '   ',
                gravedad: Gravedad.LEVE,
                fecha: antigua,
                cambiosEstado: []
            });

            expect(lesion.getFecha()).toEqual(antigua);
            expect(lesion.getZona()).toHaveLength(500);
            expect(lesion.getDescripcion()).toBe('   ');
        });

        it('mapea todos los datos y todos los cambios de estado en orden', () => {
            const fecha = new Date('2026-10-20');

            const lesion = LesionesFactory.reconstruir({
                id: 5,
                boxeadorId: 7,
                zona: 'HOMBRO',
                descripcion: 'Molestia al levantar el brazo',
                gravedad: Gravedad.MODERADA,
                fecha,
                cambiosEstado: [
                    { id: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-20T10:00:00Z') },
                    { id: 2, estadoAnterior: EstadoLesion.ACTIVA, estadoActual: EstadoLesion.RECUPERADA, fecha: new Date('2026-10-25T10:00:00Z') },
                    { id: 3, estadoAnterior: EstadoLesion.RECUPERADA, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-28T10:00:00Z') }
                ]
            });

            expect(lesion.getId()).toBe(5);
            expect(lesion.getBoxeadorId()).toBe(7);
            expect(lesion.getZona()).toBe('HOMBRO');
            expect(lesion.getDescripcion()).toBe('Molestia al levantar el brazo');
            expect(lesion.getGravedad()).toBe(Gravedad.MODERADA);
            expect(lesion.getFecha()).toEqual(fecha);
            expect(lesion.getCambiosEstado().map((c) => ({
                id: c.getId(),
                estadoAnterior: c.getEstadoAnterior(),
                estadoActual: c.getEstadoActual(),
                fecha: c.getFecha()
            }))).toEqual([
                { id: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-20T10:00:00Z') },
                { id: 2, estadoAnterior: EstadoLesion.ACTIVA, estadoActual: EstadoLesion.RECUPERADA, fecha: new Date('2026-10-25T10:00:00Z') },
                { id: 3, estadoAnterior: EstadoLesion.RECUPERADA, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-28T10:00:00Z') }
            ]);
            expect(lesion.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        });
    });

    describe('crear (datos)', () => {
        it('crea la lesión sin id con los datos del input', () => {
            const fecha = new Date('2026-10-20');

            const lesion = LesionesFactory.crear(crearInput(fecha));

            expect(lesion.getId()).toBeNull();
            expect(lesion.getBoxeadorId()).toBe(7);
            expect(lesion.getZona()).toBe('HOMBRO');
            expect(lesion.getDescripcion()).toBe('Molestia al levantar el brazo');
            expect(lesion.getGravedad()).toBe(Gravedad.MODERADA);
            expect(lesion.getFecha()).toEqual(fecha);
            expect(lesion.getCambiosEstado()[0].getId()).toBeNull();
        });
    });
});
