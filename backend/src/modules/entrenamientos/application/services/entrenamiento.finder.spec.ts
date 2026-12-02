import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { RutinaNoEncontradaException } from
    '../exceptions/rutina-no-encontrada.exception';

import { EjercicioNoEncontradoException } from
    '../exceptions/ejercicio-no-encontrado.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('EntrenamientoFinder', () => {

    // Buscar un entrenamiento que existe.
    it('debe retornar el entrenamiento encontrado', async () => {

        const mocks = crearMocksEntrenamientos();

        const resultado = await mocks.finder.findOrFail(21);

        expect(resultado).toBe(mocks.entrenamiento);

        expect(mocks.repo.findById)
            .toHaveBeenCalledWith(21, false);
    });


    // Simular un entrenamiento inexistente.
    it('debe lanzar una excepción si el entrenamiento no existe', async () => {

        const mocks = crearMocksEntrenamientos();

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            mocks.finder.findOrFail(999)
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );
    });


    // Comprobar que transmite el parámetro de bloqueo.
    it('debe solicitar el bloqueo cuando corresponde', async () => {

        const mocks = crearMocksEntrenamientos();

        await mocks.finder.findOrFail(21, true);

        expect(mocks.repo.findById)
            .toHaveBeenCalledWith(21, true);
    });


    // Buscar el entrenamiento propietario de una rutina.
    it('debe encontrar el entrenamiento mediante el ID de rutina', async () => {

        const mocks = crearMocksEntrenamientos();

        const resultado =
            await mocks.finder.findByRutinaOrFail(44);

        expect(resultado.getId()).toBe(21);
    });


    it('debe rechazar una rutina inexistente', async () => {

        const mocks = crearMocksEntrenamientos();

        mocks.repo.findByRutinaId.mockResolvedValue(null);

        await expect(
            mocks.finder.findByRutinaOrFail(999)
        ).rejects.toThrow(RutinaNoEncontradaException);
    });


    // Buscar una rutina dentro del agregado.
    it('debe encontrar una rutina del entrenamiento', () => {

        const mocks = crearMocksEntrenamientos();

        const rutina = mocks.finder.buscarRutina(
            mocks.entrenamiento,
            44
        );

        expect(rutina.getId()).toBe(44);
    });


    it('debe rechazar una rutina que no pertenece al entrenamiento', () => {

        const mocks = crearMocksEntrenamientos();

        expect(() =>
            mocks.finder.buscarRutina(
                mocks.entrenamiento,
                999
            )
        ).toThrow(RutinaNoEncontradaException);
    });


    // Buscar un ejercicio dentro de su rutina.
    it('debe encontrar un ejercicio de la rutina', () => {

        const mocks = crearMocksEntrenamientos();

        const rutina = mocks.entrenamiento.getRutinas()[0]!;

        const ejercicio = mocks.finder.buscarEjercicio(
            rutina,
            101
        );

        expect(ejercicio.getId()).toBe(101);
    });


    it('debe rechazar un ejercicio que pertenece a otra rutina', () => {

        const mocks = crearMocksEntrenamientos();

        const rutina = mocks.entrenamiento.getRutinas()[0]!;

        expect(() =>
            mocks.finder.buscarEjercicio(rutina, 102)
        ).toThrow(EjercicioNoEncontradoException);
    });
});