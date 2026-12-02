import { ForbiddenException } from '@nestjs/common';

import { DefinirObjetivoUseCase } from
    './definir-objetivo.use-case';

import { Objetivo } from '../../domain/entities';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { PesoObjetivoInvalidoException } from
    '../../domain/exceptions/peso-objetivo-invalido.exception';

import { DescripcionObjetivoInvalidaException } from
    '../../domain/exceptions/descripcion-objetivo-invalida.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('DefinirObjetivoUseCase - HU-02', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: DefinirObjetivoUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new DefinirObjetivoUseCase(
            mocks.repository,
            mocks.uow,
            mocks.validator
        );
    });


    // Crear un objetivo con peso.
    it('debe permitir definir un objetivo válido', async () => {

        const resultado = await useCase.execute(21, 3, {
            descripcion: 'Alcanzar Welter',
            pesoObjetivo: 66.7
        });

        expect(resultado).toEqual({
            idObjetivo: 10,
            descripcion: 'Alcanzar Welter',
            pesoObjetivo: 66.7
        });

        expect(mocks.repo.saveObjetivo)
            .toHaveBeenCalledWith(
                21,
                expect.any(Objetivo)
            );
    });


    // El peso es opcional.
    it('debe permitir definir un objetivo sin peso', async () => {

        const resultado = await useCase.execute(21, 3, {
            descripcion: 'Mejorar resistencia'
        });

        expect(resultado.pesoObjetivo).toBeNull();

        expect(mocks.repo.saveObjetivo)
            .toHaveBeenCalledTimes(1);
    });


    // No permitir objetivos de entrenamientos inexistentes.
    it('debe rechazar un entrenamiento inexistente', async () => {

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(999, 3, {
                descripcion: 'Mejorar resistencia'
            })
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );

        expect(mocks.repo.saveObjetivo)
            .not.toHaveBeenCalled();
    });


    // Comprobar los permisos del entrenador.
    it('debe rechazar a un entrenador no autorizado', async () => {

        await expect(
            useCase.execute(21, 99, {
                descripcion: 'Mejorar resistencia'
            })
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.saveObjetivo)
            .not.toHaveBeenCalled();
    });


    // No persistir objetivos con peso inválido.
    it.each([0, -10])(
        'debe rechazar el peso objetivo %s',
        async peso => {

            await expect(
                useCase.execute(21, 3, {
                    descripcion: 'Alcanzar Welter',
                    pesoObjetivo: peso
                })
            ).rejects.toThrow(
                PesoObjetivoInvalidoException
            );

            expect(mocks.repo.saveObjetivo)
                .not.toHaveBeenCalled();
        }
    );


    // La descripción debe contener información.
    it('debe rechazar un objetivo sin descripción válida', async () => {

        await expect(
            useCase.execute(21, 3, {
                descripcion: '   '
            })
        ).rejects.toThrow(
            DescripcionObjetivoInvalidaException
        );

        expect(mocks.repo.saveObjetivo)
            .not.toHaveBeenCalled();
    });
});