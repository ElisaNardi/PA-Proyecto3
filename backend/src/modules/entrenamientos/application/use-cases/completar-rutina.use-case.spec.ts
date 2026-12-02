import { ForbiddenException } from '@nestjs/common';

import { CompletarRutinaUseCase } from
    './completar-rutina.use-case';

import { RutinaNoEncontradaException } from
    '../exceptions/rutina-no-encontrada.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('CompletarRutinaUseCase - HU-04', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: CompletarRutinaUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new CompletarRutinaUseCase(
            mocks.repository,
            mocks.uow,
            mocks.finder,
            mocks.validator
        );
    });


    // Marcar la rutina completa como realizada.
    it('debe completar una rutina del boxeador', async () => {

        const resultado = await useCase.execute(44, 7);

        expect(resultado.completada).toBe(true);

        expect(resultado.ejercicios[0]!.completado)
            .toBe(true);

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    // No afectar las demás rutinas del entrenamiento.
    it('debe conservar pendientes las otras rutinas', async () => {

        await useCase.execute(44, 7);

        const otraRutina =
            mocks.entrenamiento.getRutinas()[1]!;

        expect(otraRutina.estaCompletada()).toBe(false);
    });


    // No eliminar información de cumplimiento anterior.
    it('debe conservar los datos realizados', async () => {

        const ejercicio =
            mocks.entrenamiento.getRutinas()[0]!.getEjercicios()[0]!;

        ejercicio.completar({
            segundosRealizados: 150
        });

        const resultado = await useCase.execute(44, 7);

        expect(
            resultado.ejercicios[0]!.segundosRealizados
        ).toBe(150);
    });


    it('debe impedir completar una rutina de otro boxeador', async () => {

        await expect(
            useCase.execute(44, 99)
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe rechazar una rutina inexistente', async () => {

        mocks.repo.findByRutinaId.mockResolvedValue(null);

        await expect(
            useCase.execute(999, 7)
        ).rejects.toThrow(RutinaNoEncontradaException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe solicitar el bloqueo durante el cumplimiento', async () => {

        await useCase.execute(44, 7);

        expect(mocks.repo.findByRutinaId)
            .toHaveBeenCalledWith(44, true);
    });
});