import { EntrenamientosFactory } from './entrenamientos.factory';
import { TipoEntrenamiento } from '../enums';
import type { CrearEntrenamientoInput } from '../inputs';
import { EntrenamientoSinRutinasException, RutinaSinEjerciciosException, EjercicioSinMedidaValidaException, FechaPeleaRequeridaException } from '../exceptions';

function crearInputValido(): CrearEntrenamientoInput {
    return {
        boxeadorId: 7,
        tipoEntrenamiento: TipoEntrenamiento.PRE_PELEA,
        fechaInicio: new Date('2026-11-01'),
        fechaFin: new Date('2026-11-20'),
        fechaPelea: new Date('2026-11-22'),
        rutinas: [
            {
                ejercicios: [
                    {
                        nombre: 'Sombra',
                        descripcion: 'Tres rounds de sombra',
                        series: 3,
                        repeticiones: null,
                        duracionSegundos: 180,
                        peso: null
                    }
                ]
            }
        ]
    };
}

describe('EntrenamientosFactory', () => { //agrupar pruebas relacionadas.
    it('Debe crear un entrenamiento válido', () => { //it=representa un caso de prueba
        const input = crearInputValido();
        const entrenamiento =
            EntrenamientosFactory.crear(input); //método que queremos probar
        expect(entrenamiento.getId()).toBeNull();
        expect(entrenamiento.getBoxeadorId()).toBe(7); //expect() ==Espero que el resultado del método getBoxeadorId() sea igual a 7
        expect(entrenamiento.getTipo())
            .toBe(TipoEntrenamiento.PRE_PELEA);
        expect(entrenamiento.getRutinas())
            .toHaveLength(1);//construir la rutina
        expect(entrenamiento.getObjetivos())
            .toHaveLength(0); //nace sin objetivos
        expect(entrenamiento.estaRealizado())
            .toBe(false); //un entrenamiento nuevo no esta realizado
    });

    //Entrenamiento sin rutinas
    it('Debe rechazar un entrenamiento sin rutinas', () => {
    const input = crearInputValido();
    input.rutinas = [];
    expect(() => EntrenamientosFactory.crear(input))
        .toThrow(EntrenamientoSinRutinasException);
    });

    //Rutina sin ejercicios
    it('Debe rechazar una rutina sin ejercicios', () => {
    const input = crearInputValido();
    input.rutinas = [
        {
            ejercicios: []
        }
    ];
    expect(() => EntrenamientosFactory.crear(input))
        .toThrow(RutinaSinEjerciciosException);

    });

    //Ejercicio con repeticiones y duración
    it('Debe rechazar un ejercicio con ambas medidas', () => {
    const input = crearInputValido();
    input.rutinas[0]!.ejercicios[0]!.repeticiones = 12;
    //rutinas[0] -> Primera rutina del entrenamiento - ejercicios[0] -> Primer ejercicio de esa rutina - repeticiones = 12 -> Modificamos las repeticiones de ese ejercicio
    expect(() => EntrenamientosFactory.crear(input))
        .toThrow(EjercicioSinMedidaValidaException);

    });

    //Ejercicio sin ninguna medida
    it('Debe rechazar un ejercicio sin ninguna medida', () => {
    const input = crearInputValido();
    input.rutinas[0]!.ejercicios[0]!.duracionSegundos = null;
    expect(() => EntrenamientosFactory.crear(input))
        .toThrow(EjercicioSinMedidaValidaException);

    });

    //Entrenamiento PRE_PELEA sin fecha de pelea
    it('Debe exigir fecha de pelea para PRE_PELEA', () => {
    const input = crearInputValido();
    input.fechaPelea = null;
    expect(() => EntrenamientosFactory.crear(input))
        .toThrow(FechaPeleaRequeridaException);

    });

    //Entrenamiento rutinario sin fecha de pelea
    it('debe permitir un rutinario sin fecha de pelea', () => {
    const input = crearInputValido();
    input.tipoEntrenamiento = TipoEntrenamiento.RUTINARIO;
    input.fechaPelea = null;
    const entrenamiento =
        EntrenamientosFactory.crear(input);
    expect(entrenamiento.getTipo())
        .toBe(TipoEntrenamiento.RUTINARIO);
    expect(entrenamiento.getFechaPelea())
        .toBeNull();

    });

    //Ejercicio válido por repeticiones
    //que la factory transforma correctamente el peso utilizando el VO Medida
    it('Debe crear un ejercicio por repeticiones', () => {
    const input = crearInputValido();
    const datosEjercicio = input.rutinas[0]!.ejercicios[0]!;
    datosEjercicio.repeticiones = 12;
    datosEjercicio.duracionSegundos = null;
    datosEjercicio.peso = 40;
    const entrenamiento =
        EntrenamientosFactory.crear(input);
    const ejercicio =
        entrenamiento.getRutinas()[0]!.getEjercicios()[0]!;
    expect(ejercicio.getRepeticiones()).toBe(12);
    expect(ejercicio.getDuracionSegundos()).toBeNull();
    expect(ejercicio.getPeso()).toBe(40);
    expect(ejercicio.fueCompletado()).toBe(false);
    });

});