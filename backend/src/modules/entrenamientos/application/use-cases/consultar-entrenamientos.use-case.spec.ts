import {
    BadRequestException,
    ForbiddenException
} from '@nestjs/common';

import { ConsultarEntrenamientosUseCase } from
    './consultar-entrenamientos.use-case';

import { Rol } from '../../../../shared/domain/enums';

import { EstadoEntrenamiento } from '../../domain/enums';

import { crearEntrenamientoDePrueba } from
    '../../testing/entrenamiento.fixture';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('ConsultarEntrenamientosUseCase - HU-03', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: ConsultarEntrenamientosUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new ConsultarEntrenamientosUseCase(
            mocks.repository,
            mocks.validator
        );
    });


    // Utilizar el ID del boxeador autenticado.
    it('debe listar los entrenamientos propios', async () => {

        const resultado = await useCase.execute(
            7,
            Rol.BOXEADOR,
            {}
        );

        expect(resultado).toHaveLength(1);

        expect(mocks.repo.findByBoxeadorId)
            .toHaveBeenCalledWith(7);
    });


    // Impedir la consulta de entrenamientos ajenos.
    it('debe rechazar la consulta de otro boxeador', async () => {

        await expect(
            useCase.execute(
                7,
                Rol.BOXEADOR,
                { boxeadorId: 99 }
            )
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.findByBoxeadorId)
            .not.toHaveBeenCalled();
    });


    // Verificar el filtro de entrenamientos pendientes.
    it('debe filtrar los entrenamientos pendientes', async () => {

        const realizado = crearEntrenamientoDePrueba();

        realizado.getRutinas().forEach(
            rutina => rutina.completar()
        );

        mocks.repo.findByBoxeadorId.mockResolvedValue([
            mocks.entrenamiento,
            realizado
        ]);

        const resultado = await useCase.execute(
            7,
            Rol.BOXEADOR,
            { estado: EstadoEntrenamiento.PENDIENTE }
        );

        expect(resultado).toHaveLength(1);

        expect(resultado[0]!.estado)
            .toBe(EstadoEntrenamiento.PENDIENTE);
    });


    // Verificar el filtro de entrenamientos realizados.
    it('debe filtrar los entrenamientos realizados', async () => {

        const realizado = crearEntrenamientoDePrueba();

        realizado.getRutinas().forEach(
            rutina => rutina.completar()
        );

        mocks.repo.findByBoxeadorId.mockResolvedValue([
            mocks.entrenamiento,
            realizado
        ]);

        const resultado = await useCase.execute(
            7,
            Rol.BOXEADOR,
            { estado: EstadoEntrenamiento.REALIZADO }
        );

        expect(resultado).toHaveLength(1);

        expect(resultado[0]!.estado)
            .toBe(EstadoEntrenamiento.REALIZADO);
    });


    it('debe permitir consultar al entrenador vinculado', async () => {

        const resultado = await useCase.execute(
            3,
            Rol.ENTRENADOR,
            { boxeadorId: 7 }
        );

        expect(resultado).toHaveLength(1);
    });


    it('debe rechazar a un entrenador no vinculado', async () => {

        await expect(
            useCase.execute(
                99,
                Rol.ENTRENADOR,
                { boxeadorId: 7 }
            )
        ).rejects.toThrow(ForbiddenException);
    });


    it('debe exigir boxeadorId cuando consulta un entrenador', async () => {

        await expect(
            useCase.execute(
                3,
                Rol.ENTRENADOR,
                {}
            )
        ).rejects.toThrow(BadRequestException);
    });


    // Si no existen entrenamientos, retornar un array vacío.
    it('debe devolver una lista vacía cuando no tiene entrenamientos', async () => {

        mocks.repo.findByBoxeadorId.mockResolvedValue([]);

        const resultado = await useCase.execute(
            7,
            Rol.BOXEADOR,
            {}
        );

        expect(resultado).toEqual([]);
    });
});