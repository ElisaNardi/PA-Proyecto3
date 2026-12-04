import { Ejercicio, Entrenamiento, Objetivo, Rutina } from "../../../entrenamientos/domain/entities";
import { TipoEntrenamiento } from "../../../entrenamientos/domain/enums";
import { type IEntrenamientosRepository } from "../../../entrenamientos/domain/ports/entrenamientos-repository.port";

import { EntrenamientosLector } from "./entrenamientos.lector";

const crearEjercicio = (id: number) =>
    new Ejercicio(id, 'Sombra', 'Tres rounds', null, 180, 3, null, false, null, null, null);

// Rutina con un ejercicio; si "completada" es true, la deja realizada.
function crearRutina(id: number, completada: boolean): Rutina {
    const rutina = new Rutina(id, [crearEjercicio(id * 10)]);
    if (completada) {
        rutina.completar();
    }
    return rutina;
}

function crearEntrenamiento(
    id: number,
    inicio: string,
    fin: string | null,
    rutinas: Rutina[],
    objetivos: Objetivo[] = []
): Entrenamiento {
    return new Entrenamiento(id, 7, TipoEntrenamiento.RUTINARIO, rutinas, objetivos, new Date(inicio), fin ? new Date(fin) : null, null, 3);
}

const objetivo = (id: number, peso: number | null) => new Objetivo(id, 'Objetivo', Objetivo.construirPeso(peso));

describe('EntrenamientosLector', () => {
    const findByBoxeadorId = jest.fn<Promise<Entrenamiento[]>, [number]>();
    const repositorio = { findByBoxeadorId } as unknown as IEntrenamientosRepository;
    const lector = new EntrenamientosLector(repositorio);

    beforeEach(() => {
        findByBoxeadorId.mockReset();
    });

    describe('findRutinasEntre', () => {
        const desde = new Date('2026-09-01');
        const hasta = new Date('2026-10-26');

        it('devuelve las rutinas de los entrenamientos del período, marcando cuáles están completadas', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-09-10', '2026-09-30', [crearRutina(1, true), crearRutina(2, false)]),
                crearEntrenamiento(2, '2026-10-01', '2026-10-20', [crearRutina(3, true)])
            ]);

            const rutinas = await lector.findRutinasEntre(7, desde, hasta);

            expect(rutinas).toEqual([{ completada: true }, { completada: false }, { completada: true }]);
        });

        it('deja afuera los entrenamientos que terminaron antes o empiezan después del período', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-07-01', '2026-08-31', [crearRutina(1, true)]),
                crearEntrenamiento(2, '2026-10-27', '2026-11-15', [crearRutina(2, true)]),
                crearEntrenamiento(3, '2026-09-15', '2026-09-20', [crearRutina(3, false)])
            ]);

            const rutinas = await lector.findRutinasEntre(7, desde, hasta);

            expect(rutinas).toEqual([{ completada: false }]);
        });

        it('cuenta un entrenamiento que arrancó antes y termina dentro del período', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-08-20', '2026-09-05', [crearRutina(1, true)])
            ]);

            await expect(lector.findRutinasEntre(7, desde, hasta)).resolves.toEqual([{ completada: true }]);
        });

        it('cuenta un entrenamiento sin fecha de fin que empezó antes de que termine el período', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-06-01', null, [crearRutina(1, false)])
            ]);

            await expect(lector.findRutinasEntre(7, desde, hasta)).resolves.toEqual([{ completada: false }]);
        });

        it('incluye un entrenamiento que empieza justo el día "hasta"', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-10-26', '2026-11-10', [crearRutina(1, false)])
            ]);

            await expect(lector.findRutinasEntre(7, desde, hasta)).resolves.toEqual([{ completada: false }]);
        });

        it('devuelve una lista vacía si el boxeador no tiene entrenamientos', async () => {
            findByBoxeadorId.mockResolvedValue([]);

            await expect(lector.findRutinasEntre(7, desde, hasta)).resolves.toEqual([]);
        });
    });

    describe('findPesoObjetivoVigente', () => {
        it('devuelve el peso del último objetivo con peso del entrenamiento más reciente', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-08-01', '2026-08-31', [crearRutina(1, true)], [objetivo(1, 70)]),
                crearEntrenamiento(2, '2026-10-01', null, [crearRutina(2, false)], [objetivo(2, 68), objetivo(3, 66.7)])
            ]);

            await expect(lector.findPesoObjetivoVigente(7)).resolves.toBe(66.7);
        });

        it('ignora los objetivos sin peso y sigue con los anteriores', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-08-01', '2026-08-31', [crearRutina(1, true)], [objetivo(1, 70)]),
                crearEntrenamiento(2, '2026-10-01', null, [crearRutina(2, false)], [objetivo(2, null)])
            ]);

            await expect(lector.findPesoObjetivoVigente(7)).resolves.toBe(70);
        });

        it('devuelve null si ningún objetivo tiene peso', async () => {
            findByBoxeadorId.mockResolvedValue([
                crearEntrenamiento(1, '2026-10-01', null, [crearRutina(1, false)], [objetivo(1, null)])
            ]);

            await expect(lector.findPesoObjetivoVigente(7)).resolves.toBeNull();
        });

        it('devuelve null si no hay entrenamientos', async () => {
            findByBoxeadorId.mockResolvedValue([]);

            await expect(lector.findPesoObjetivoVigente(7)).resolves.toBeNull();
        });
    });
});
