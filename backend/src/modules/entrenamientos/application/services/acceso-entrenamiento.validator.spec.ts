import { ForbiddenException } from '@nestjs/common';

import { Rol } from '../../../../shared/domain/enums';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('AccesoEntrenamientoValidator', () => {

    // Entrenador responsable y vinculado al boxeador.
    it('debe permitir el acceso al entrenador responsable', async () => {

        const mocks = crearMocksEntrenamientos();

        await expect(
            mocks.validator.validarEntrenador(
                mocks.entrenamiento,
                3
            )
        ).resolves.toBeUndefined();
    });


    // Rechazar a un entrenador que no creó el entrenamiento.
    it('debe rechazar a otro entrenador', async () => {

        const mocks = crearMocksEntrenamientos();

        await expect(
            mocks.validator.validarEntrenador(
                mocks.entrenamiento,
                99
            )
        ).rejects.toThrow(ForbiddenException);
    });


    // El entrenador responsable también debe mantener el vínculo.
    it('debe rechazar a un entrenador que perdió el vínculo', async () => {

        const mocks = crearMocksEntrenamientos();

        mocks.boxeadorFinder.findOrFail.mockResolvedValue({
            getEntrenadorId: () => 99
        });

        await expect(
            mocks.validator.validarEntrenador(
                mocks.entrenamiento,
                3
            )
        ).rejects.toThrow(ForbiddenException);
    });


    // El boxeador puede acceder a sus propios entrenamientos.
    it('debe permitir el acceso al boxeador propietario', () => {

        const mocks = crearMocksEntrenamientos();

        expect(() =>
            mocks.validator.validarBoxeador(
                mocks.entrenamiento,
                7
            )
        ).not.toThrow();
    });


    // Impedir que un boxeador acceda a otro entrenamiento.
    it('debe rechazar a otro boxeador', () => {

        const mocks = crearMocksEntrenamientos();

        expect(() =>
            mocks.validator.validarBoxeador(
                mocks.entrenamiento,
                99
            )
        ).toThrow(ForbiddenException);
    });


    it('debe permitir la consulta al boxeador propietario', async () => {

        const mocks = crearMocksEntrenamientos();

        await expect(
            mocks.validator.validarConsulta(
                mocks.entrenamiento,
                7,
                Rol.BOXEADOR
            )
        ).resolves.toBeUndefined();
    });


    it('debe permitir la consulta al entrenador responsable', async () => {

        const mocks = crearMocksEntrenamientos();

        await expect(
            mocks.validator.validarConsulta(
                mocks.entrenamiento,
                3,
                Rol.ENTRENADOR
            )
        ).resolves.toBeUndefined();
    });


    it('debe rechazar la consulta de otro boxeador', async () => {

        const mocks = crearMocksEntrenamientos();

        await expect(
            mocks.validator.validarConsulta(
                mocks.entrenamiento,
                99,
                Rol.BOXEADOR
            )
        ).rejects.toThrow(ForbiddenException);
    });
});