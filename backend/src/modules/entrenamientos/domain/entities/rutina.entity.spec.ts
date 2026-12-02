import { Rutina } from './rutina.entity';

import { EntrenamientosFactory } from
    '../factories/entrenamientos.factory';

import { RutinaSinEjerciciosException } from
    '../exceptions/rutina-sin-ejercicios.exception';

import { DomainException } from
    '../../../../shared/domain/exceptions';

import {
    crearEntrenamientoDePrueba,
    crearEjercicioInput
} from '../../testing/entrenamiento.fixture';


describe('Rutina - Entidad de dominio', () => {

    // HU-04: una rutina nueva no está realizada.
    it('debe estar pendiente inicialmente', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        expect(rutina.estaCompletada()).toBe(false);
    });


    // HU-04: completar la rutina implica completar sus ejercicios.
    it('debe marcar todos sus ejercicios como realizados', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        rutina.completar();

        expect(rutina.estaCompletada()).toBe(true);

        expect(
            rutina.getEjercicios().every(
                ejercicio => ejercicio.fueCompletado()
            )
        ).toBe(true);
    });


    // Completar una rutina no debe borrar información anterior.
    it('debe conservar los valores de cumplimiento registrados', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        const ejercicio = rutina.getEjercicios()[0]!;

        ejercicio.completar({
            segundosRealizados: 150
        });

        rutina.completar();

        expect(ejercicio.getSegundosRealizados()).toBe(150);
    });


    // El sistema no debe inventar valores reales.
    it('debe completar la rutina sin inventar pesos o repeticiones', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[1]!;

        rutina.completar();

        const ejercicio = rutina.getEjercicios()[0]!;

        expect(ejercicio.fueCompletado()).toBe(true);

        expect(ejercicio.getPesoRealizado()).toBeNull();

        expect(ejercicio.getRepeticionesRealizadas()).toBeNull();
    });


    // Detectar si existe información histórica.
    it('debe identificar una rutina con cumplimiento', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        expect(rutina.tieneCumplimiento()).toBe(false);

        rutina.completar();

        expect(rutina.tieneCumplimiento()).toBe(true);
    });


    // HU-05: incorporar un ejercicio nuevo.
    it('debe permitir agregar ejercicios', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        const nuevo = EntrenamientosFactory.crearEjercicio(
            crearEjercicioInput()
        );

        rutina.ajustarEjercicios([nuevo], []);

        expect(rutina.getEjercicios()).toHaveLength(2);
    });


    // Invariante: la rutina debe tener al menos un ejercicio.
    it('no debe permitir eliminar el último ejercicio', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        expect(() =>
            rutina.ajustarEjercicios([], [101])
        ).toThrow(RutinaSinEjerciciosException);

        expect(rutina.getEjercicios()).toHaveLength(1);
    });


    // Permitir eliminar un ejercicio si se incorpora otro.
    it('debe permitir reemplazar un ejercicio pendiente', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        const nuevo = EntrenamientosFactory.crearEjercicio(
            crearEjercicioInput()
        );

        rutina.ajustarEjercicios([nuevo], [101]);

        expect(rutina.getEjercicios()).toHaveLength(1);

        expect(rutina.getEjercicios()[0]!.getNombre())
            .toBe('Sentadillas');
    });


    // No perder el cumplimiento registrado.
    it('no debe permitir eliminar ejercicios completados', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        rutina.completar();

        const nuevo = EntrenamientosFactory.crearEjercicio(
            crearEjercicioInput()
        );

        expect(() =>
            rutina.ajustarEjercicios([nuevo], [101])
        ).toThrow(DomainException);
    });


    // Protección adicional para rutinas inválidas.
    it('no debe completar una rutina sin ejercicios', () => {

        const rutina = new Rutina(null, []);

        expect(() =>
            rutina.completar()
        ).toThrow(RutinaSinEjerciciosException);
    });


    // Comprobar el encapsulamiento de la colección.
    it('debe proteger la colección interna de ejercicios', () => {

        const entrenamiento = crearEntrenamientoDePrueba();

        const rutina = entrenamiento.getRutinas()[0]!;

        const ejercicios = rutina.getEjercicios();

        ejercicios.pop();

        expect(rutina.getEjercicios()).toHaveLength(1);
    });
});