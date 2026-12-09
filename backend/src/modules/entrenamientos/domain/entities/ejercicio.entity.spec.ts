import { AppErrorCode } from '../../../../shared/exceptions';
import { Ejercicio } from './ejercicio.entity';
import { ValorNegativoException, DomainException } from'../../../../shared/domain/exceptions';
import { CumplimientoInvalidoException } from'../exceptions/cumplimiento-invalido.exception';
import { EjercicioSinMedidaValidaException } from'../exceptions/ejercicio-sin-medida-valida.exception';
import {crearEntrenamientoDePrueba,crearEjercicioInput} from '../../testing/entrenamiento.fixture';

describe('Ejercicio - Entidad de dominio', () => {
    let ejercicioTiempo: Ejercicio;
    let ejercicioRepeticiones: Ejercicio;

    beforeEach(() => {
        // Crear ejercicios nuevos antes de cada prueba.
        const entrenamiento = crearEntrenamientoDePrueba();

        ejercicioTiempo =
            entrenamiento.getRutinas()[0]!.getEjercicios()[0]!;

        ejercicioRepeticiones =
            entrenamiento.getRutinas()[1]!.getEjercicios()[0]!;
    });


    // HU-04: registrar un ejercicio realizado por tiempo.
    it('debe registrar los segundos realizados', () => {
        ejercicioTiempo.completar({
            segundosRealizados: 160
        });
        expect(ejercicioTiempo.fueCompletado()).toBe(true);
        expect(ejercicioTiempo.getSegundosRealizados()).toBe(160);
    });


    // HU-04: registrar peso y repeticiones realizadas.
    it('debe registrar peso y repeticiones', () => {
        ejercicioRepeticiones.completar({
            pesoRealizado: 35,
            repeticionesRealizadas: 10
        });
        expect(ejercicioRepeticiones.getPesoRealizado()).toBe(35);
        expect( ejercicioRepeticiones.getRepeticionesRealizadas()).toBe(10);
        expect(ejercicioRepeticiones.fueCompletado()).toBe(true);
    });


    // Los valores realizados pueden ser iguales a cero.
    it('debe permitir peso y repeticiones iguales a cero', () => {
        ejercicioRepeticiones.completar({
            pesoRealizado: 0,
            repeticionesRealizadas: 0
        });
        expect(ejercicioRepeticiones.getPesoRealizado()).toBe(0);
        expect(ejercicioRepeticiones.getRepeticionesRealizadas()).toBe(0);
    });

    // Probar diferentes valores de peso inválidos.
    it.each([-1, -20, NaN, Infinity])(
        'debe rechazar el peso realizado inválido %s',
        peso => {
            expect(() =>
                ejercicioRepeticiones.completar({
                    pesoRealizado: peso
                })
            ).toThrow(ValorNegativoException);
            expect(
                ejercicioRepeticiones.fueCompletado()
            ).toBe(false);
        }
    );

    // Las repeticiones deben ser números enteros no negativos.
    it.each([-1, -5, 2.5])(
        'debe rechazar las repeticiones inválidas %s',
        repeticiones => {
            expect(() =>
                ejercicioRepeticiones.completar({
                    repeticionesRealizadas: repeticiones
                })
            ).toThrow(ValorNegativoException);
        }
    );

    // Los segundos también deben ser enteros no negativos.
    it.each([-1, -10, 2.5])(
        'debe rechazar los segundos inválidos %s',
        segundos => {
            expect(() =>
                ejercicioTiempo.completar({
                    segundosRealizados: segundos
                })
            ).toThrow(ValorNegativoException);
        }
    );

    // No registrar repeticiones en ejercicios por tiempo.
    it('debe rechazar repeticiones en ejercicios por tiempo', () => {
        expect(() =>
            ejercicioTiempo.completar({
                repeticionesRealizadas: 12
            })
        ).toThrow(CumplimientoInvalidoException);
    });

    // No registrar segundos en ejercicios por repeticiones.
    it('debe rechazar segundos en ejercicios por repeticiones', () => {
        expect(() =>
            ejercicioRepeticiones.completar({
                segundosRealizados: 150
            })
        ).toThrow(CumplimientoInvalidoException);
    });

    // Marcar un ejercicio como completado sin valores adicionales.
    it('debe permitir marcar un ejercicio como completado', () => {
        ejercicioTiempo.marcarCompletado();
        expect(ejercicioTiempo.fueCompletado()).toBe(true);
        expect(ejercicioTiempo.getSegundosRealizados()).toBeNull();
    });


    // HU-05: modificar los parámetros planificados.
    it('debe permitir modificar los parámetros del ejercicio', () => {
        ejercicioRepeticiones.modificarPlanificacion({
            ...crearEjercicioInput(),
            series: 5,
            repeticiones: 15,
            peso: 50
        });
        expect(ejercicioRepeticiones.getSeries()).toBe(5);
        expect(ejercicioRepeticiones.getRepeticiones()).toBe(15);
        expect(ejercicioRepeticiones.getPeso()).toBe(50);
    });


    // Un ejercicio debe tener exactamente una medida de ejecución.
    it('debe rechazar repeticiones y duración simultáneas', () => {
        expect(() =>
            ejercicioRepeticiones.modificarPlanificacion({
                ...crearEjercicioInput(),
                duracionSegundos: 180
            })
        ).toThrow(EjercicioSinMedidaValidaException);
    });


    it('debe rechazar un ejercicio sin medida de ejecución', () => {
        expect(() =>
            ejercicioRepeticiones.modificarPlanificacion({
                ...crearEjercicioInput(),
                repeticiones: null,
                duracionSegundos: null
            })
        ).toThrow(EjercicioSinMedidaValidaException);
    });


    // Un ejercicio cumplido no se edita (misma regla que al eliminarlo): se conserva el historial.
    it('debe rechazar con 409 editar un ejercicio con cumplimiento y no modificarlo', () => {
        ejercicioRepeticiones.completar({
            pesoRealizado: 20,
            repeticionesRealizadas: 8
        });

        const edicion = () => ejercicioRepeticiones.modificarPlanificacion({
            ...crearEjercicioInput(),
            peso: 50,
            repeticiones: 15
        });

        expect(edicion).toThrow(DomainException);
        expect(edicion).toThrow(expect.objectContaining({
            code: AppErrorCode.CONFLICT,
            message: 'No se puede editar un ejercicio con cumplimiento registrado'
        }));
        expect(ejercicioRepeticiones.getPeso()).not.toBe(50);
        expect(ejercicioRepeticiones.getPesoRealizado()).toBe(20);
        expect(ejercicioRepeticiones.getRepeticionesRealizadas()).toBe(8);
    });

    it('debe rechazar con 409 editar un ejercicio marcado completado sin valores realizados', () => {
        ejercicioRepeticiones.marcarCompletado();

        expect(() => ejercicioRepeticiones.modificarPlanificacion(crearEjercicioInput()))
            .toThrow(expect.objectContaining({ code: AppErrorCode.CONFLICT }));
    });

    it('debe permitir editar un ejercicio sin cumplimiento', () => {
        ejercicioRepeticiones.modificarPlanificacion({
            ...crearEjercicioInput(),
            peso: 50,
            repeticiones: 15
        });

        expect(ejercicioRepeticiones.getPeso()).toBe(50);
        expect(ejercicioRepeticiones.getRepeticiones()).toBe(15);
    });

    // Con cumplimiento no se puede editar nada, tampoco la modalidad.
    it('debe rechazar el cambio de modalidad de un ejercicio realizado', () => {
        ejercicioTiempo.completar({
            segundosRealizados: 150
        });

        expect(() =>
            ejercicioTiempo.modificarPlanificacion(
                crearEjercicioInput()
            )
        ).toThrow(DomainException);
    });

    it('debe rechazar cantidades de series inválidas', () => {
        expect(() =>
            ejercicioRepeticiones.modificarPlanificacion({
                ...crearEjercicioInput(),
                series: 0
            })
        ).toThrow(DomainException);
    });
});