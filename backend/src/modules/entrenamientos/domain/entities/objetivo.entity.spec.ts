import { Objetivo } from './objetivo.entity';
import { EntrenamientosFactory } from'../factories/entrenamientos.factory';
import { PesoObjetivoInvalidoException } from'../exceptions/peso-objetivo-invalido.exception';
import { DescripcionObjetivoInvalidaException } from'../exceptions/descripcion-objetivo-invalida.exception';

describe('Objetivo - Reglas de negocio HU-02', () => {
    // Probar la creación de un objetivo con peso.
    it('debe permitir crear un objetivo con peso válido', () => {

        // Arrange: preparar los datos.
        const input = {
            descripcion: 'Alcanzar el peso Welter',
            pesoObjetivo: 66.7
        };

        // Act: crear el objetivo.
        const objetivo = EntrenamientosFactory.crearObjetivo(
            input
        );

        // Assert: verificar los resultados.
        expect(objetivo.getId()).toBeNull();

        expect(objetivo.getDescripcion()).toBe(
            'Alcanzar el peso Welter'
        );

        expect(objetivo.getPesoObjetivo()).toBe(66.7);
    });

    // El peso objetivo no es obligatorio.
    it('debe permitir crear un objetivo sin peso', () => {

        const objetivo = EntrenamientosFactory.crearObjetivo({
            descripcion: 'Mejorar resistencia',
            pesoObjetivo: null
        });

        expect(objetivo.getPesoObjetivo()).toBeNull();
    });

    // Probar diferentes valores de descripción inválidos.
    it.each(['', ' ', '   '])(
        'debe rechazar una descripción vacía: "%s"',
        descripcion => {

            expect(() =>
                EntrenamientosFactory.crearObjetivo({
                    descripcion,
                    pesoObjetivo: null
                })
            ).toThrow(DescripcionObjetivoInvalidaException);
        }
    );

    // Probar diferentes pesos que incumplen la regla de negocio.
    it.each([0, -1, -66.7, NaN, Infinity])(
        'debe rechazar el peso inválido %s',
        peso => {

            expect(() =>
                EntrenamientosFactory.crearObjetivo({
                    descripcion: 'Alcanzar determinado peso',
                    pesoObjetivo: peso
                })
            ).toThrow(PesoObjetivoInvalidoException);
        }
    );

    // Probar la modificación de un objetivo existente.
    it('debe permitir modificar un objetivo', () => {

        const objetivo = new Objetivo(
            9,
            'Objetivo anterior',
            Objetivo.construirPeso(66.7)
        );

        objetivo.modificar(
            'Nuevo objetivo',
            65
        );

        expect(objetivo.getId()).toBe(9);

        expect(objetivo.getDescripcion()).toBe(
            'Nuevo objetivo'
        );

        expect(objetivo.getPesoObjetivo()).toBe(65);
    });

    // Permitir eliminar el peso objetivo.
    it('debe permitir eliminar el peso objetivo', () => {

        const objetivo = EntrenamientosFactory.crearObjetivo({
            descripcion: 'Alcanzar el peso Welter',
            pesoObjetivo: 66.7
        });

        objetivo.modificar(
            'Mejorar resistencia',
            null
        );

        expect(objetivo.getPesoObjetivo()).toBeNull();
    });

    // Verificar que una modificación inválida no altere el objeto.
    it('debe conservar sus valores si el nuevo peso es inválido', () => {

        const objetivo = EntrenamientosFactory.crearObjetivo({
            descripcion: 'Objetivo original',
            pesoObjetivo: 66.7
        });

        expect(() =>
            objetivo.modificar('Nueva descripción', -50)
        ).toThrow(PesoObjetivoInvalidoException);

        expect(objetivo.getDescripcion()).toBe(
            'Objetivo original'
        );

        expect(objetivo.getPesoObjetivo()).toBe(66.7);
    });

    // Verificar que no se permita una descripción vacía al modificar.
    it('debe rechazar una modificación sin descripción válida', () => {

        const objetivo = EntrenamientosFactory.crearObjetivo({
            descripcion: 'Objetivo original',
            pesoObjetivo: null
        });

        expect(() =>
            objetivo.modificar('', null)
        ).toThrow(DescripcionObjetivoInvalidaException);
    });
});