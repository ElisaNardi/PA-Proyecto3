import {
    Entrenamiento,
    Rutina,
    Ejercicio,
    Objetivo
} from '../domain/entities';

import { TipoEntrenamiento } from '../domain/enums';

// Fixture: genera un entrenamiento de prueba.
// Simula un entrenamiento recuperado de la base de datos,
// por eso todos sus elementos tienen identificadores.

export function crearEntrenamientoDePrueba(): Entrenamiento {

    // Ejercicio por tiempo.
    const ejercicio1 = new Ejercicio(
        101,
        'Sombra',
        'Tres rounds de sombra',
        null,
        180,
        3,
        null,
        false,
        null,
        null,
        null
    );

    // Ejercicio por repeticiones.
    const ejercicio2 = new Ejercicio(
        102,
        'Flexiones',
        'Trabajo de fuerza',
        12,
        null,
        3,
        null,
        false,
        null,
        null,
        null
    );

    // Rutinas asignadas al entrenamiento.
    const rutina1 = new Rutina(44, [ejercicio1]);
    const rutina2 = new Rutina(45, [ejercicio2]);

    // Objetivo previamente asignado.
    const objetivo = new Objetivo(
        9,
        'Mejorar resistencia',
        Objetivo.construirPeso(66.7)
    );

    // Entrenamiento del boxeador 7,
    // asignado por el entrenador 3.
    return new Entrenamiento(
        21,
        7,
        TipoEntrenamiento.PRE_PELEA,
        [rutina1, rutina2],
        [objetivo],
        new Date('2026-12-01'),
        new Date('2026-12-20'),
        new Date('2026-12-22'),
        3
    );
}


// Datos válidos para crear o modificar ejercicios.
export function crearEjercicioInput() {

    return {
        nombre: 'Sentadillas',
        descripcion: 'Trabajo de piernas',
        series: 3,
        repeticiones: 12,
        duracionSegundos: null,
        peso: 40
    };
}