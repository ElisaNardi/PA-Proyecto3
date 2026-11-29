import { EstadoLesion, Gravedad } from "../enums";
import { LesionYaEnEseEstadoException } from "../exceptions";
import { LesionesFactory } from "../factories";

const AHORA = new Date('2026-11-04T15:00:00Z');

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
});
