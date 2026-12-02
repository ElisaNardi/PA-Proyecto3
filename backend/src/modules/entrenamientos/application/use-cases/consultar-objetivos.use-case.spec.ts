import { ForbiddenException } from '@nestjs/common';

import { ConsultarObjetivosUseCase } from
    './consultar-objetivos.use-case';

import { Rol } from '../../../../shared/domain/enums';

import { Entrenamiento } from '../../domain/entities';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('ConsultarObjetivosUseCase - HU-02', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: ConsultarObjetivosUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new ConsultarObjetivosUseCase(
            mocks.repository,
            mocks.validator
        );
    });


    // El boxeador puede consultar sus objetivos.
    it('debe permitir la consulta al boxeador propietario', async () => {

        const resultado = await useCase.execute(
            21,
            7,
            Rol.BOXEADOR
        );

        expect(resultado).toEqual([
            {
                idObjetivo: 9,
                descripcion: 'Mejorar resistencia',
                pesoObjetivo: 66.7
            }
        ]);
    });


    // El entrenador responsable también puede consultarlos.
    it('debe permitir la consulta al entrenador responsable', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            Rol.ENTRENADOR
        );

        expect(resultado).toHaveLength(1);
    });


    it('debe rechazar la consulta de otro boxeador', async () => {

        await expect(
            useCase.execute(21, 99, Rol.BOXEADOR)
        ).rejects.toThrow(ForbiddenException);
    });


    it('debe rechazar la consulta de otro entrenador', async () => {

        await expect(
            useCase.execute(21, 99, Rol.ENTRENADOR)
        ).rejects.toThrow(ForbiddenException);
    });


    it('debe rechazar un entrenamiento inexistente', async () => {

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(999, 7, Rol.BOXEADOR)
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );
    });


    // Consultar no debe modificar ni guardar información.
    it('no debe realizar operaciones de escritura', async () => {

        await useCase.execute(21, 7, Rol.BOXEADOR);

        expect(mocks.repo.save).not.toHaveBeenCalled();

        expect(mocks.repo.saveObjetivo).not.toHaveBeenCalled();

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe devolver un array vacío si no tiene objetivos', async () => {

        const e = mocks.entrenamiento;

        const sinObjetivos = new Entrenamiento(
            e.getId(),
            e.getBoxeadorId(),
            e.getTipo(),
            e.getRutinas(),
            [],
            e.getFechaInicio(),
            e.getFechaFin(),
            e.getFechaPelea(),
            e.getEntrenadorId()
        );

        mocks.repo.findById.mockResolvedValue(sinObjetivos);

        const resultado = await useCase.execute(
            21,
            7,
            Rol.BOXEADOR
        );

        expect(resultado).toEqual([]);
    });
});