import { AppErrorCode } from '../../../../shared/exceptions';
import { DomainException } from '../../../../shared/domain/exceptions';

import { TipoEntrenamiento } from '../enums';
import { EntrenamientosFactory } from '../factories/entrenamientos.factory';
import { FechaPeleaRequeridaException } from '../exceptions/fecha-pelea-requerida.exception';
import type { CrearEntrenamientoInput } from '../inputs';
import { crearEntrenamientoDePrueba } from '../../testing/entrenamiento.fixture';

import { Entrenamiento } from './entrenamiento.entity';

const d = (iso: string) => new Date(iso);

const input = (cambios: Partial<CrearEntrenamientoInput> = {}): CrearEntrenamientoInput => ({
    boxeadorId: 7,
    tipoEntrenamiento: TipoEntrenamiento.PRE_PELEA,
    fechaInicio: d('2026-11-01'),
    fechaFin: d('2026-11-20'),
    fechaPelea: d('2026-11-22'),
    rutinas: [{ ejercicios: [{ nombre: 'Sombra', descripcion: 'Rounds', series: 3, repeticiones: null, duracionSegundos: 180, peso: null }] }],
    ...cambios
});

const MENSAJE_FIN = 'La fecha de fin no puede ser anterior a la de inicio';
const MENSAJE_PELEA = 'La fecha de pelea no puede ser anterior a la preparación';

describe('Reglas de fechas del entrenamiento (crear y ajustar usan la misma validación)', () => {
    describe('al crear', () => {
        it('rechaza fin < inicio con el mismo mensaje que al ajustar', () => {
            const creacion = () => EntrenamientosFactory.crear(input({ fechaFin: d('2026-10-31') }));

            expect(creacion).toThrow(DomainException);
            expect(creacion).toThrow(MENSAJE_FIN);
            expect(creacion).toThrow(expect.objectContaining({ code: AppErrorCode.INVALID_INPUT }));
        });

        it('rechaza PRE_PELEA con pelea < inicio', () => {
            const creacion = () => EntrenamientosFactory.crear(input({ fechaFin: null, fechaPelea: d('2026-10-31') }));

            expect(creacion).toThrow(MENSAJE_PELEA);
        });

        it('rechaza PRE_PELEA con pelea anterior al fin', () => {
            expect(() => EntrenamientosFactory.crear(input({ fechaPelea: d('2026-11-10') }))).toThrow(MENSAJE_PELEA);
        });

        it('rechaza PRE_PELEA sin fecha de pelea', () => {
            expect(() => EntrenamientosFactory.crear(input({ fechaPelea: null }))).toThrow(FechaPeleaRequeridaException);
        });

        it('en un RUTINARIO no aplica la regla de la pelea', () => {
            expect(() => EntrenamientosFactory.crear(input({
                tipoEntrenamiento: TipoEntrenamiento.RUTINARIO, fechaFin: null, fechaPelea: d('2026-10-01'),
            }))).not.toThrow();
        });

        it('permite fin == inicio y pelea == fin', () => {
            expect(() => EntrenamientosFactory.crear(input({ fechaFin: d('2026-11-01'), fechaPelea: d('2026-11-01') }))).not.toThrow();
        });

        it('permite un entrenamiento que ya empezó (sin límite inferior)', () => {
            expect(() => EntrenamientosFactory.crear(input({
                fechaInicio: d('2020-01-01'), fechaFin: null, fechaPelea: d('2026-11-22'),
            }))).not.toThrow();
        });

        it.each([
            ['inicio', { fechaInicio: d('9999-12-31'), fechaFin: null, fechaPelea: d('9999-12-31'), tipoEntrenamiento: TipoEntrenamiento.RUTINARIO }],
            ['fin', { fechaFin: d('9999-12-31'), fechaPelea: d('9999-12-31') }],
            ['pelea', { fechaPelea: d('9999-12-31') }],
        ] as const)('rechaza una fecha de %s más allá del límite', (nombre, cambios) => {
            const creacion = () => EntrenamientosFactory.crear(input({ ...cambios }));

            expect(creacion).toThrow(DomainException);
            expect(creacion).toThrow(expect.objectContaining({
                code: AppErrorCode.INVALID_INPUT,
                message: `La fecha de ${nombre} no puede superar los 2 años desde hoy`,
            }));
        });
    });

    describe('al ajustar', () => {
        it('aplica las mismas reglas', () => {
            const e = crearEntrenamientoDePrueba();
            expect(() => e.ajustar(TipoEntrenamiento.RUTINARIO, d('2026-11-10'), d('2026-11-01'), null)).toThrow(MENSAJE_FIN);
            expect(() => e.ajustar(TipoEntrenamiento.PRE_PELEA, d('2026-11-10'), null, d('2026-11-01'))).toThrow(MENSAJE_PELEA);
            expect(() => e.ajustar(TipoEntrenamiento.RUTINARIO, d('9999-12-31'), null, null)).toThrow('inicio no puede superar');
        });

        it('si falla no modifica el entrenamiento', () => {
            const e = crearEntrenamientoDePrueba();
            const inicio = e.getFechaInicio();

            expect(() => e.ajustar(TipoEntrenamiento.RUTINARIO, d('9999-12-31'), null, null)).toThrow(DomainException);
            expect(e.getFechaInicio()).toBe(inicio);
        });
    });

    describe('límite superior', () => {
        const ahora = d('2026-12-09T12:00:00Z');
        const validar = (inicio: string) =>
            Entrenamiento.validarFechas(TipoEntrenamiento.RUTINARIO, d(inicio), null, null, ahora);

        it('acepta hasta exactamente 2 años desde hoy', () => {
            expect(() => validar('2028-12-09T12:00:00Z')).not.toThrow();
        });

        it('rechaza apenas pasado ese límite', () => {
            expect(() => validar('2028-12-09T12:00:01Z')).toThrow('no puede superar los 2 años');
            expect(() => validar('2028-12-10')).toThrow('no puede superar los 2 años');
        });
    });

    describe('reconstitución desde la base (no revalida)', () => {
        it('construir con fechas incoherentes o fuera de límite no lanza', () => {
            const base = crearEntrenamientoDePrueba();

            expect(() => new Entrenamiento(
                1, 7, TipoEntrenamiento.PRE_PELEA, base.getRutinas(), [],
                d('9999-12-31'), d('2000-01-01'), null, 3,
            )).not.toThrow();
        });
    });
});
