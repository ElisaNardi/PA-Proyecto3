import { ForbiddenException } from '@nestjs/common';

import { ModificarObjetivoUseCase } from
    './modificar-objetivo.use-case';

import { ObjetivoNoEncontradoException } from
    '../exceptions/objetivo-no-encontrado.exception';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { PesoObjetivoInvalidoException } from
    '../../domain/exceptions/peso-objetivo-invalido.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('ModificarObjetivoUseCase - HU-02', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: ModificarObjetivoUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new ModificarObjetivoUseCase(
            mocks.repository,
            mocks.uow,
            mocks.validator
        );
    });


    // Modificar exclusivamente el peso.
    it('debe permitir modificar el peso objetivo', async () => {

        const resultado = await useCase.execute(
            21,
            9,
            3,
            { pesoObjetivo: 65 }
        );

        expect(resultado.idObjetivo).toBe(9);

        expect(resultado.pesoObjetivo).toBe(65);

        expect(mocks.repo.saveObjetivo)
            .toHaveBeenCalledTimes(1);
    });


    // Conservar los valores que no fueron enviados.
    it('debe conservar el peso si solo cambia la descripción', async () => {

        const resultado = await useCase.execute(
            21,
            9,
            3,
            { descripcion: 'Nueva meta' }
        );

        expect(resultado.descripcion).toBe('Nueva meta');

        expect(resultado.pesoObjetivo).toBe(66.7);
    });


    // null permite eliminar el peso objetivo.
    it('debe permitir eliminar el peso objetivo', async () => {

        const resultado = await useCase.execute(
            21,
            9,
            3,
            { pesoObjetivo: null }
        );

        expect(resultado.pesoObjetivo).toBeNull();
    });


    // No permitir modificar objetivos de otros entrenamientos.
    it('debe rechazar un objetivo inexistente en el entrenamiento', async () => {

        await expect(
            useCase.execute(
                21,
                999,
                3,
                { pesoObjetivo: 65 }
            )
        ).rejects.toThrow(ObjetivoNoEncontradoException);

        expect(mocks.repo.saveObjetivo)
            .not.toHaveBeenCalled();
    });


    it('debe rechazar un entrenamiento inexistente', async () => {

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(
                999,
                9,
                3,
                { pesoObjetivo: 65 }
            )
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );
    });


    it('debe rechazar al entrenador no responsable', async () => {

        await expect(
            useCase.execute(
                21,
                9,
                99,
                { pesoObjetivo: 65 }
            )
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.saveObjetivo)
            .not.toHaveBeenCalled();
    });


    it('no debe guardar un peso objetivo negativo', async () => {

        await expect(
            useCase.execute(
                21,
                9,
                3,
                { pesoObjetivo: -5 }
            )
        ).rejects.toThrow(
            PesoObjetivoInvalidoException
        );

        expect(mocks.repo.saveObjetivo)
            .not.toHaveBeenCalled();
    });
});