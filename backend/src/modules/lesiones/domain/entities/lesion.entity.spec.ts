import { AppErrorCode } from "../../../../shared/exceptions";

import { EstadoLesion, Gravedad } from "../enums";
import { LesionYaEnEseEstadoException } from "../exceptions";
import { LesionesFactory } from "../factories";
import { ReconstruirCambioEstado } from "../inputs";

import { CambioEstadoLesion } from "./cambio-estado-lesion.entity";

const AHORA = new Date('2026-11-04T15:00:00Z');

const reconstruirLesion = (cambiosEstado: ReconstruirCambioEstado[]) => LesionesFactory.reconstruir({
    id: 5,
    boxeadorId: 7,
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    fecha: new Date('2026-10-20'),
    cambiosEstado
});

const crearLesion = (fecha: Date) => LesionesFactory.crear({
    boxeadorId: 7,
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    fecha
});

describe('Lesion', () => {
    afterEach(() => {
        jest.useRealTimers();
    });

    it('creada con fecha pasada y marcada como recuperada queda RECUPERADA con un cambio en el momento actual', () => {
        const fechaLesion = new Date('2026-10-20');
        const ahora = new Date('2026-11-04T15:00:00Z');
        jest.useFakeTimers({ now: ahora });

        const lesion = LesionesFactory.crear({
            boxeadorId: 7,
            zona: 'HOMBRO',
            descripcion: 'Molestia al levantar el brazo',
            gravedad: Gravedad.MODERADA,
            fecha: fechaLesion
        });

        lesion.marcarRecuperada();

        expect(lesion.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        const cambios = lesion.getCambiosEstado();
        expect(cambios).toHaveLength(2);
        expect(cambios[1].getEstadoAnterior()).toBe(EstadoLesion.ACTIVA);
        expect(cambios[1].getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        expect(cambios[1].getFecha()).not.toEqual(fechaLesion);
        expect(cambios[1].getFecha()).toEqual(ahora);
    });

    describe('cambios de estado en el mismo milisegundo', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.setSystemTime(AHORA);
        });

        it('creada con fecha = ahora y marcada recuperada en el mismo instante queda RECUPERADA', () => {
            const lesion = crearLesion(new Date());

            lesion.marcarRecuperada();

            expect(lesion.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        });

        it('un segundo marcarRecuperada en el mismo instante lanza LesionYaEnEseEstadoException', () => {
            const lesion = crearLesion(new Date());
            lesion.marcarRecuperada();

            expect(() => lesion.marcarRecuperada()).toThrow(LesionYaEnEseEstadoException);
            expect(lesion.getCambiosEstado()).toHaveLength(2);
        });

        it('marcarActiva después de recuperarla en el mismo instante vuelve a ACTIVA', () => {
            const lesion = crearLesion(new Date());
            lesion.marcarRecuperada();

            lesion.marcarActiva();

            expect(lesion.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
            expect(lesion.getCambiosEstado()).toHaveLength(3);
        });
    });

    describe('transiciones', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.setSystemTime(AHORA);
        });

        it('marcarRecuperada genera un cambio ACTIVA → RECUPERADA sin id y con la fecha actual', () => {
            const lesion = crearLesion(new Date('2026-10-20'));

            lesion.marcarRecuperada();

            const nuevo = lesion.getCambiosEstado()[1];
            expect(nuevo.getId()).toBeNull();
            expect(nuevo.getEstadoAnterior()).toBe(EstadoLesion.ACTIVA);
            expect(nuevo.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
            expect(nuevo.getFecha()).toEqual(AHORA);
        });

        it('marcarActiva sobre una lesión recuperada genera un cambio RECUPERADA → ACTIVA', () => {
            const lesion = crearLesion(new Date('2026-10-20'));
            lesion.marcarRecuperada();
            jest.setSystemTime(new Date('2026-11-05T09:00:00Z'));

            lesion.marcarActiva();

            const cambios = lesion.getCambiosEstado();
            expect(cambios).toHaveLength(3);
            expect(cambios[2].getEstadoAnterior()).toBe(EstadoLesion.RECUPERADA);
            expect(cambios[2].getEstadoActual()).toBe(EstadoLesion.ACTIVA);
            expect(cambios[2].getFecha()).toEqual(new Date('2026-11-05T09:00:00Z'));
            expect(lesion.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        });

        it('marcarActiva sobre una lesión activa lanza LesionYaEnEseEstadoException y no agrega cambios', () => {
            const lesion = crearLesion(new Date('2026-10-20'));

            expect(() => lesion.marcarActiva()).toThrow(LesionYaEnEseEstadoException);
            expect(lesion.getCambiosEstado()).toHaveLength(1);
        });

        it('marcarRecuperada sobre una lesión recuperada lanza LesionYaEnEseEstadoException con código CONFLICT', () => {
            const lesion = crearLesion(new Date('2026-10-20'));
            lesion.marcarRecuperada();

            expect(() => lesion.marcarRecuperada()).toThrow(expect.objectContaining({
                code: AppErrorCode.CONFLICT,
                message: 'No es posible cambiar al mismo estado actual'
            }));
            expect(lesion.getCambiosEstado()).toHaveLength(2);
        });
    });

    describe('getEstadoActual', () => {
        it('toma el cambio de fecha más reciente aunque no sea el último del array', () => {
            const lesion = reconstruirLesion([
                { id: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-20T10:00:00Z') },
                { id: 3, estadoAnterior: EstadoLesion.ACTIVA, estadoActual: EstadoLesion.RECUPERADA, fecha: new Date('2026-10-30T10:00:00Z') },
                { id: 2, estadoAnterior: EstadoLesion.RECUPERADA, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-25T10:00:00Z') }
            ]);

            expect(lesion.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        });

        it('sin cambios de estado devuelve ACTIVA', () => {
            expect(reconstruirLesion([]).getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        });

        it('sin cambios de estado, marcarRecuperada registra el cambio desde ACTIVA', () => {
            jest.useFakeTimers();
            jest.setSystemTime(AHORA);
            const lesion = reconstruirLesion([]);

            lesion.marcarRecuperada();

            expect(lesion.getCambiosEstado()[0].getEstadoAnterior()).toBe(EstadoLesion.ACTIVA);
            expect(lesion.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        });
    });

    describe('getCambiosEstado', () => {
        it('devuelve una copia: mutarla no afecta a la entidad', () => {
            const lesion = reconstruirLesion([
                { id: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-20T10:00:00Z') }
            ]);

            const copia = lesion.getCambiosEstado() as CambioEstadoLesion[];
            copia.push(CambioEstadoLesion.crear({
                estadoAnterior: EstadoLesion.ACTIVA,
                estadoNuevo: EstadoLesion.RECUPERADA,
                fecha: new Date('2026-10-30T10:00:00Z')
            }));
            copia.length = 0;

            expect(lesion.getCambiosEstado()).toHaveLength(1);
            expect(lesion.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        });
    });

    it('expone sus datos por getters', () => {
        const fecha = new Date('2026-10-20');
        const lesion = LesionesFactory.reconstruir({
            id: 5,
            boxeadorId: 7,
            zona: 'RODILLA',
            descripcion: 'Esguince',
            gravedad: Gravedad.GRAVE,
            fecha,
            cambiosEstado: []
        });

        expect(lesion.getId()).toBe(5);
        expect(lesion.getBoxeadorId()).toBe(7);
        expect(lesion.getZona()).toBe('RODILLA');
        expect(lesion.getDescripcion()).toBe('Esguince');
        expect(lesion.getGravedad()).toBe(Gravedad.GRAVE);
        expect(lesion.getFecha()).toEqual(fecha);
    });
});
