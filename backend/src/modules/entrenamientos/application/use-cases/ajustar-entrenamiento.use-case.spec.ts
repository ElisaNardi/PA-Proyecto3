import { ForbiddenException } from '@nestjs/common';

import { AjustarEntrenamientoUseCase } from
    './ajustar-entrenamiento.use-case';

import { TipoEntrenamiento } from '../../domain/enums';

import { FechaPeleaRequeridaException } from
    '../../domain/exceptions/fecha-pelea-requerida.exception';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('AjustarEntrenamientoUseCase - HU-05', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: AjustarEntrenamientoUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new AjustarEntrenamientoUseCase(
            mocks.repository,
            mocks.uow,
            mocks.finder,
            mocks.validator,
            mocks.advertencias
        );
    });


    // Modificar únicamente una fecha.
    it('debe permitir modificar la fecha de finalización', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            { fechaFin: '2026-12-21' }
        );

        expect(resultado.fechaFin).toBe('2026-12-21');

        expect(resultado.fechaInicio).toBe('2026-12-01');

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    // Modificar el tipo de entrenamiento.
    it('debe permitir cambiar el tipo de entrenamiento', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            {
                tipoEntrenamiento: TipoEntrenamiento.RUTINARIO,
                fechaPelea: null
            }
        );

        expect(resultado.tipoEntrenamiento)
            .toBe(TipoEntrenamiento.RUTINARIO);

        expect(resultado.fechaPelea).toBeNull();
    });


    // Conservar los atributos que no fueron modificados.
    it('debe conservar los objetivos y las rutinas', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            { fechaFin: '2026-12-21' }
        );

        expect(resultado.objetivos).toHaveLength(1);

        expect(resultado.rutinas).toHaveLength(2);
    });


    // Solo puede ajustar el entrenador responsable.
    it('debe rechazar a otro entrenador', async () => {

        await expect(
            useCase.execute(
                21,
                99,
                { fechaFin: '2026-12-21' }
            )
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // El vínculo con el boxeador debe continuar vigente.
    it('debe rechazar al entrenador que perdió el vínculo', async () => {

        mocks.boxeadorFinder.findOrFail.mockResolvedValue({
            getEntrenadorId: () => 99
        });

        await expect(
            useCase.execute(
                21,
                3,
                { fechaFin: '2026-12-21' }
            )
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Respetar las reglas de los entrenamientos pre-pelea.
    it('debe impedir eliminar la fecha de pelea de un pre-pelea', async () => {

        await expect(
            useCase.execute(
                21,
                3,
                { fechaPelea: null }
            )
        ).rejects.toThrow(FechaPeleaRequeridaException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Las lesiones son informativas, no bloqueantes.
    it('debe devolver advertencias sin impedir el ajuste', async () => {

        mocks.advertenciasService.obtener.mockResolvedValue([
            {
                tipo: 'LESION_ACTIVA',
                lesionId: 5,
                zona: 'HOMBRO',
                mensaje: 'Lesión activa en hombro'
            }
        ]);

        const resultado = await useCase.execute(
            21,
            3,
            { fechaFin: '2026-12-21' }
        );

        expect(resultado.advertencias).toHaveLength(1);

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    it('debe consultar las lesiones del boxeador correspondiente', async () => {

        await useCase.execute(
            21,
            3,
            { fechaFin: '2026-12-21' }
        );

        expect(mocks.advertenciasService.obtener)
            .toHaveBeenCalledWith(7, 3);
    });


    it('debe rechazar un entrenamiento inexistente', async () => {

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(
                999,
                3,
                { fechaFin: '2026-12-21' }
            )
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );
    });
});