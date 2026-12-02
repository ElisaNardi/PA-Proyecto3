import { ForbiddenException } from '@nestjs/common';

import { ConsultarAdvertenciasUseCase } from
    './consultar-advertencias.use-case';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('ConsultarAdvertenciasUseCase - HU-05', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: ConsultarAdvertenciasUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new ConsultarAdvertenciasUseCase(
            mocks.finder,
            mocks.validator,
            mocks.advertencias
        );
    });


    // Consultar las advertencias antes de confirmar un ajuste.
    it('debe devolver las lesiones activas como advertencias', async () => {

        mocks.advertenciasService.obtener.mockResolvedValue([
            {
                tipo: 'LESION_ACTIVA',
                lesionId: 5,
                zona: 'HOMBRO',
                mensaje: 'Lesión activa en hombro'
            }
        ]);

        const resultado = await useCase.execute(21, 3);

        expect(resultado).toHaveLength(1);

        expect(resultado[0]!.tipo).toBe('LESION_ACTIVA');

        expect(resultado[0]!.zona).toBe('HOMBRO');
    });


    // Si no existen lesiones, devolver un array vacío.
    it('debe devolver una lista vacía si no hay lesiones', async () => {

        const resultado = await useCase.execute(21, 3);

        expect(resultado).toEqual([]);
    });


    // Consultar advertencias no debe confirmar cambios.
    it('no debe guardar modificaciones en el entrenamiento', async () => {

        await useCase.execute(21, 3);

        expect(mocks.repo.update).not.toHaveBeenCalled();

        expect(mocks.repo.save).not.toHaveBeenCalled();
    });


    it('debe rechazar al entrenador no responsable', async () => {

        await expect(
            useCase.execute(21, 99)
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.advertenciasService.obtener)
            .not.toHaveBeenCalled();
    });


    it('debe rechazar un entrenamiento inexistente', async () => {

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(999, 3)
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );
    });
});