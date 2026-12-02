//Construcción de ejercicios, rutinas y entrenamiento con sus reglas iniciales

import type { CrearEjercicioInput } from '../inputs/crear-ejercicio.input';
import type { CrearRutinaInput } from '../inputs/crear-rutina.input';
import type { CrearEntrenamientoInput } from '../inputs/crear-entrenamiento.input';

import { Ejercicio, Rutina, Entrenamiento } from '../entities';
import { TipoEntrenamiento } from '../enums';
import { Medida } from '../../../../shared/domain/value-objects';

import { RutinaSinEjerciciosException } from '../exceptions/rutina-sin-ejercicios.exception';
import { EjercicioSinMedidaValidaException } from '../exceptions/ejercicio-sin-medida-valida.exception';
import { EntrenamientoSinRutinasException } from '../exceptions/entrenamiento-sin-rutinas.exception';
import { FechaPeleaRequeridaException } from '../exceptions/fecha-pelea-requerida.exception';
import { Objetivo } from '../entities/objetivo.entity';
import type { CrearObjetivoInput } from '../inputs/crear-objetivo.input';

export class EntrenamientosFactory {
    //METODO 1: para construir un entrenamiento primero hay que construir sus ejercicios y rutinas
    //d == datos, Parámetro que contiene los datos.
    public static crearEjercicio(d: CrearEjercicioInput): Ejercicio {
    const tieneRepeticiones = d.repeticiones !== null;
    const tieneDuracion = d.duracionSegundos !== null;

    //que exista exactamente una de las dos medidas.
    if (tieneRepeticiones === tieneDuracion) {
        throw new EjercicioSinMedidaValidaException();
    }

    //transformar el peso a Medida en vez de number
    let peso: Medida | null;
    if (d.peso === null) {
        peso = null;
    } else {
        peso = Medida.create(d.peso, 'peso');
    }

    //creando el objeto, cómo debe nacer un ejercicio nuevo
    return new Ejercicio(
        null, d.nombre, d.descripcion,
        d.repeticiones, d.duracionSegundos, d.series, peso,
        false, null, null, null
        //completado, pesoRealizado, repeticionesRealizadas, segundosRealizados
    );
    }

    //METODO 2: recibe la ficha de una rutina:
    public static crearRutina(d: CrearRutinaInput): Rutina {
    if (d.ejercicios.length === 0) { //Una rutina debe tener al menos un ejercicio
        throw new RutinaSinEjerciciosException();
    }

    const ejercicios = d.ejercicios.map(e => this.crearEjercicio(e));
    return new Rutina(null, ejercicios);
    }

    //METODO 3: entrada pública que llamará el caso de uso
    static crear(d: CrearEntrenamientoInput): Entrenamiento {
    if (d.rutinas.length === 0) {//que exista al menos una rutina
        throw new EntrenamientoSinRutinasException();
    }
    if (d.tipoEntrenamiento === TipoEntrenamiento.PRE_PELEA && d.fechaPelea === null) {
        throw new FechaPeleaRequeridaException(); //que exista una fecha de pelea.
    }

    const rutinas = d.rutinas.map(r => this.crearRutina(r));

    const entrenamiento = new Entrenamiento( null, d.boxeadorId, d.tipoEntrenamiento, rutinas, [], d.fechaInicio, d.fechaFin, d.fechaPelea, d.entrenadorId ?? null );

    return new Entrenamiento(
        null, d.boxeadorId, d.tipoEntrenamiento,
        rutinas, [], d.fechaInicio, d.fechaFin, d.fechaPelea
        //id-> null, [] -> objetivos
    );
    }

    // Construye un objetivo nuevo a partir de los datos del input
    public static crearObjetivo(d: CrearObjetivoInput): Objetivo {
    // Convertir el peso recibido a un Value Object
    // Si no se indicó peso, conservar null
    const peso = Objetivo.construirPeso(d.pesoObjetivo);
    // El ID es null porque todavía no fue guardado
    // El constructor de Objetivo valida la descripción
    return new Objetivo(
        null,
        d.descripcion,
        peso
    );
}
}