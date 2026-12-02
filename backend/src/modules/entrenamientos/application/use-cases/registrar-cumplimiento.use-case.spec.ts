import { ForbiddenException } from '@nestjs/common';

import { RegistrarCumplimientoUseCase } from
    './registrar-cumplimiento.use-case';

import { EjercicioNoEncontradoException } from
    '../exceptions/ejercicio-no-encontrado.exception';

import { RutinaNoEncontradaException } from
    '../exceptions/rutina-no-encontrada.exception';

import { ValorNegativoException } from
    '../../../../shared/domain/exceptions';

import { CumplimientoInvalidoException } from
    '../../domain/exceptions/cumplimiento-invalido.exception';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('RegistrarCumplimientoUseCase - HU-04', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: RegistrarCumplimientoUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        useCase = new RegistrarCumplimientoUseCase(
            mocks.repository,
            mocks.uow,
            mocks.finder,
            mocks.validator
        );
    });


    // Registrar un ejercicio por tiempo.
    it('debe registrar los segundos realizados', async () => {

        const resultado = await useCase.execute(
            44,
            101,
            7,
            {
                completado: true,
                segundosRealizados: 160
            }
        );

        expect(resultado.completado).toBe(true);

        expect(resultado.segundosRealizados).toBe(160);

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    // Registrar un ejercicio por repeticiones.
    it('debe registrar pesos y repeticiones realizadas', async () => {

        const resultado = await useCase.execute(
            45,
            102,
            7,
            {
                completado: true,
                pesoRealizado: 35,
                repeticionesRealizadas: 10
            }
        );

        expect(resultado.pesoRealizado).toBe(35);

        expect(resultado.repeticionesRealizadas).toBe(10);

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    // Comprobar que se admiten valores iguales a cero.
    it('debe permitir valores realizados iguales a cero', async () => {

        const resultado = await useCase.execute(
            45,
            102,
            7,
            {
                completado: true,
                pesoRealizado: 0,
                repeticionesRealizadas: 0
            }
        );

        expect(resultado.pesoRealizado).toBe(0);

        expect(resultado.repeticionesRealizadas).toBe(0);
    });


    // Solo puede registrar el cumplimiento el boxeador propietario.
    it('debe impedir registrar el cumplimiento de otro boxeador', async () => {

        await expect(
            useCase.execute(
                44,
                101,
                99,
                { completado: true }
            )
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Verificar la pertenencia del ejercicio a la rutina.
    it('debe rechazar un ejercicio de otra rutina', async () => {

        await expect(
            useCase.execute(
                44,
                102,
                7,
                { completado: true }
            )
        ).rejects.toThrow(EjercicioNoEncontradoException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe rechazar una rutina inexistente', async () => {

        mocks.repo.findByRutinaId.mockResolvedValue(null);

        await expect(
            useCase.execute(
                999,
                101,
                7,
                { completado: true }
            )
        ).rejects.toThrow(RutinaNoEncontradaException);
    });


    // No persistir valores negativos.
    it('debe rechazar un peso realizado negativo', async () => {

        await expect(
            useCase.execute(
                45,
                102,
                7,
                {
                    completado: true,
                    pesoRealizado: -10
                }
            )
        ).rejects.toThrow(ValorNegativoException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // No mezclar modalidades de ejecución.
    it('debe rechazar repeticiones en un ejercicio por tiempo', async () => {

        await expect(
            useCase.execute(
                44,
                101,
                7,
                {
                    completado: true,
                    repeticionesRealizadas: 10
                }
            )
        ).rejects.toThrow(CumplimientoInvalidoException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Al modificar un dato realizado, conservar los demás.
    it('debe conservar los valores realizados que no se modifican', async () => {

        const ejercicio =
            mocks.entrenamiento.getRutinas()[1]!.getEjercicios()[0]!;

        ejercicio.completar({
            pesoRealizado: 35,
            repeticionesRealizadas: 10
        });

        const resultado = await useCase.execute(
            45,
            102,
            7,
            {
                completado: true,
                repeticionesRealizadas: 12
            }
        );

        expect(resultado.pesoRealizado).toBe(35);

        expect(resultado.repeticionesRealizadas).toBe(12);
    });


    // Solicitar el bloqueo durante la actualización.
    it('debe recuperar el entrenamiento con bloqueo de escritura', async () => {

        await useCase.execute(
            44,
            101,
            7,
            { completado: true }
        );

        expect(mocks.repo.findByRutinaId)
            .toHaveBeenCalledWith(44, true);
    });


    // Si ocurre un error al guardar, el caso de uso debe informarlo.
    it('debe propagar los errores de persistencia', async () => {

        mocks.repo.update.mockRejectedValue(
            new Error('Error de base de datos')
        );

        await expect(
            useCase.execute(
                44,
                101,
                7,
                { completado: true }
            )
        ).rejects.toThrow('Error de base de datos');
    });
});