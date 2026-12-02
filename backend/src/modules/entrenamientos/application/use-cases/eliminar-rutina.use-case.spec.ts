import {
    ConflictException,
    ForbiddenException
} from '@nestjs/common';

import { EliminarRutinaUseCase } from
    './eliminar-rutina.use-case';

import { RutinaNoEncontradaException } from
    '../exceptions/rutina-no-encontrada.exception';

import { DomainException } from
    '../../../../shared/domain/exceptions';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('EliminarRutinaUseCase - HU-05', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: EliminarRutinaUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new EliminarRutinaUseCase(
            mocks.repository,
            mocks.uow,
            mocks.finder,
            mocks.validator
        );
    });


    // Eliminar una rutina que todavía no fue realizada.
    it('debe permitir eliminar una rutina pendiente', async () => {

        await useCase.execute(44, 3);

        expect(mocks.entrenamiento.getRutinas())
            .toHaveLength(1);

        expect(mocks.entrenamiento.getRutinas()[0]!.getId())
            .toBe(45);

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    // No permitir que el entrenamiento quede sin rutinas.
    it('debe devolver conflicto al eliminar la última rutina', async () => {

        mocks.entrenamiento.quitarRutina(
            mocks.entrenamiento.getRutinas()[0]!
        );

        await expect(
            useCase.execute(45, 3)
        ).rejects.toThrow(ConflictException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Proteger los datos históricos del boxeador.
    it('debe impedir eliminar una rutina realizada', async () => {

        mocks.entrenamiento.getRutinas()[0]!.completar();

        await expect(
            useCase.execute(44, 3)
        ).rejects.toThrow(DomainException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe impedir eliminar rutinas de otro entrenador', async () => {

        await expect(
            useCase.execute(44, 99)
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe rechazar una rutina inexistente', async () => {

        mocks.repo.findByRutinaId.mockResolvedValue(null);

        await expect(
            useCase.execute(999, 3)
        ).rejects.toThrow(RutinaNoEncontradaException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Comprobar que la eliminación no afecta los objetivos.
    it('debe conservar los objetivos del entrenamiento', async () => {

        await useCase.execute(44, 3);

        expect(mocks.entrenamiento.getObjetivos())
            .toHaveLength(1);
    });
});