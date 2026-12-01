import { ForbiddenException } from '@nestjs/common';

import { ObtenerEntrenamientoUseCase } from
    './obtener-entrenamiento.use-case';

import { Rol } from '../../../../shared/domain/enums';

import { EstadoEntrenamiento } from '../../domain/enums';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('ObtenerEntrenamientoUseCase - HU-03', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: ObtenerEntrenamientoUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new ObtenerEntrenamientoUseCase(
            mocks.finder,
            mocks.validator
        );
    });


    // El boxeador puede consultar toda su planificación.
    it('debe devolver el detalle del entrenamiento propio', async () => {

        const resultado = await useCase.execute(
            21,
            7,
            Rol.BOXEADOR
        );

        expect(resultado.idEntrenamiento).toBe(21);

        expect(resultado.tipoEntrenamiento).toBe('PRE_PELEA');

        expect(resultado.fechaInicio).toBe('2026-12-01');

        expect(resultado.fechaPelea).toBe('2026-12-22');

        expect(resultado.rutinas).toHaveLength(2);

        expect(resultado.objetivos).toHaveLength(1);
    });


    // Comprobar que se muestran los parámetros de ejecución.
    it('debe mostrar los detalles de los ejercicios', async () => {

        const resultado = await useCase.execute(
            21,
            7,
            Rol.BOXEADOR
        );

        const ejercicio = resultado.rutinas[0]!.ejercicios[0]!;

        expect(ejercicio.nombre).toBe('Sombra');

        expect(ejercicio.series).toBe(3);

        expect(ejercicio.duracionSegundos).toBe(180);
    });


    // Identificar el estado del entrenamiento.
    it('debe mostrar el estado pendiente', async () => {

        const resultado = await useCase.execute(
            21,
            7,
            Rol.BOXEADOR
        );

        expect(resultado.estado)
            .toBe(EstadoEntrenamiento.PENDIENTE);
    });


    it('debe mostrar el estado realizado', async () => {

        mocks.entrenamiento.getRutinas().forEach(
            rutina => rutina.completar()
        );

        const resultado = await useCase.execute(
            21,
            7,
            Rol.BOXEADOR
        );

        expect(resultado.estado)
            .toBe(EstadoEntrenamiento.REALIZADO);
    });


    // Verificar el permiso del entrenador responsable.
    it('debe permitir la consulta al entrenador responsable', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            Rol.ENTRENADOR
        );

        expect(resultado.idEntrenamiento).toBe(21);
    });


    it('debe impedir la consulta de otro boxeador', async () => {

        await expect(
            useCase.execute(21, 99, Rol.BOXEADOR)
        ).rejects.toThrow(ForbiddenException);
    });


    it('debe impedir la consulta de otro entrenador', async () => {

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


    // Una consulta no debe modificar la base de datos.
    it('no debe guardar cambios durante una consulta', async () => {

        await useCase.execute(21, 7, Rol.BOXEADOR);

        expect(mocks.repo.save).not.toHaveBeenCalled();

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });
});