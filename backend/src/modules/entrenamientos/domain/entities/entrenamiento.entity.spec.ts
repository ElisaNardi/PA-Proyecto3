import {
    EstadoEntrenamiento,
    TipoEntrenamiento
} from '../enums';

import { EntrenamientosFactory } from
    '../factories/entrenamientos.factory';

import { FechaPeleaRequeridaException } from
    '../exceptions/fecha-pelea-requerida.exception';

import { EntrenamientoSinRutinasException } from
    '../exceptions/entrenamiento-sin-rutinas.exception';

import { DomainException } from
    '../../../../shared/domain/exceptions';

import {
    crearEntrenamientoDePrueba,
    crearEjercicioInput
} from '../../testing/entrenamiento.fixture';


describe('Entrenamiento - Entidad de dominio', () => {

    // HU-03: verificar el estado inicial.
    it('debe estar pendiente si sus rutinas no fueron realizadas', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        expect(entrenamiento.getEstado())
            .toBe(EstadoEntrenamiento.PENDIENTE);
    });


    // HU-04: completar una sola rutina no completa el entrenamiento.
    it('debe permanecer pendiente si falta completar una rutina', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        entrenamiento.getRutinas()[0]!.completar();

        expect(entrenamiento.getEstado())
            .toBe(EstadoEntrenamiento.PENDIENTE);
    });


    // HU-04: todas las rutinas realizadas implican
    // que el entrenamiento está realizado.
    it('debe estar realizado cuando todas sus rutinas se completan', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        entrenamiento.getRutinas().forEach(
            rutina => rutina.completar()
        );

        expect(entrenamiento.getEstado())
            .toBe(EstadoEntrenamiento.REALIZADO);
    });


    // HU-05: modificar el tipo y las fechas.
    it('debe permitir ajustar los datos del entrenamiento', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        entrenamiento.ajustar(
            TipoEntrenamiento.RUTINARIO,
            new Date('2026-12-01'),
            new Date('2026-12-25'),
            null
        );

        expect(entrenamiento.getTipo())
            .toBe(TipoEntrenamiento.RUTINARIO);

        expect(entrenamiento.getFechaFin())
            .toEqual(new Date('2026-12-25'));

        expect(entrenamiento.getFechaPelea()).toBeNull();
    });


    // Un entrenamiento PRE_PELEA necesita fecha de pelea.
    it('debe rechazar un pre-pelea sin fecha de pelea', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        expect(() =>
            entrenamiento.ajustar(
                TipoEntrenamiento.PRE_PELEA,
                new Date('2026-12-01'),
                null,
                null
            )
        ).toThrow(FechaPeleaRequeridaException);
    });


    // La fecha de fin no puede ser anterior a la de inicio.
    it('debe rechazar fechas incoherentes', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        expect(() =>
            entrenamiento.ajustar(
                TipoEntrenamiento.RUTINARIO,
                new Date('2026-12-20'),
                new Date('2026-12-01'),
                null
            )
        ).toThrow(DomainException);
    });


    it('debe rechazar una fecha inválida', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        expect(() =>
            entrenamiento.ajustar(
                TipoEntrenamiento.RUTINARIO,
                new Date('fecha-invalida'),
                null,
                null
            )
        ).toThrow(DomainException);
    });


    // La preparación pre-pelea debe finalizar antes
    // o el mismo día de la pelea.
    it('debe rechazar una pelea anterior al fin de la preparación', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        expect(() =>
            entrenamiento.ajustar(
                TipoEntrenamiento.PRE_PELEA,
                new Date('2026-12-01'),
                new Date('2026-12-20'),
                new Date('2026-12-10')
            )
        ).toThrow(DomainException);
    });


    // Verificar que se pueda incorporar una rutina nueva.
    it('debe permitir agregar una rutina', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = EntrenamientosFactory.crearRutina({
            ejercicios: [crearEjercicioInput()]
        });

        entrenamiento.agregarRutina(rutina);

        expect(entrenamiento.getRutinas()).toHaveLength(3);
    });


    // Una rutina sin cumplimiento puede eliminarse.
    it('debe permitir eliminar una rutina pendiente', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        entrenamiento.quitarRutina(rutina);

        expect(entrenamiento.getRutinas()).toHaveLength(1);
    });


    // Invariante: el entrenamiento debe tener al menos una rutina.
    it('no debe permitir eliminar la última rutina', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        entrenamiento.quitarRutina(
            entrenamiento.getRutinas()[0]!
        );

        expect(() =>
            entrenamiento.quitarRutina(
                entrenamiento.getRutinas()[0]!
            )
        ).toThrow(EntrenamientoSinRutinasException);

        expect(entrenamiento.getRutinas()).toHaveLength(1);
    });


    // Conservar la información histórica del boxeador.
    it('no debe permitir eliminar una rutina con cumplimiento', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        rutina.completar();

        expect(() =>
            entrenamiento.quitarRutina(rutina)
        ).toThrow(DomainException);
    });


    // Los cambios en la planificación no deben eliminar los objetivos.
    it('debe conservar los objetivos al modificar el entrenamiento', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        entrenamiento.ajustar(
            TipoEntrenamiento.RUTINARIO,
            new Date('2026-12-01'),
            null,
            null
        );

        expect(entrenamiento.getObjetivos()).toHaveLength(1);

        expect(entrenamiento.getObjetivos()[0]!.getId())
            .toBe(9);
    });


    // Verificar que el getter no permita modificar
    // directamente la colección interna.
    it('debe proteger la colección de rutinas', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutinas = entrenamiento.getRutinas();

        rutinas.pop();

        expect(entrenamiento.getRutinas()).toHaveLength(2);
    });
});