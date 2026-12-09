import { AppErrorCode } from '../../../../shared/exceptions';
import { BadRequestException,ForbiddenException} from '@nestjs/common';
import { AjustarRutinaUseCase } from './ajustar-rutina.use-case';
import { EjercicioNoEncontradoException } from'../exceptions/ejercicio-no-encontrado.exception';
import { RutinaNoEncontradaException } from'../exceptions/rutina-no-encontrada.exception';
import { RutinaSinEjerciciosException } from '../../domain/exceptions/rutina-sin-ejercicios.exception';
import { DomainException } from '../../../../shared/domain/exceptions';
import { crearMocksEntrenamientos } from'../../testing/entrenamientos.mocks';

describe('AjustarRutinaUseCase - HU-05', () => {
    let mocks: ReturnType<typeof crearMocksEntrenamientos>;
    let useCase: AjustarRutinaUseCase;
    beforeEach(() => {
        mocks = crearMocksEntrenamientos();
        useCase = new AjustarRutinaUseCase(
            mocks.repository,
            mocks.uow,
            mocks.finder,
            mocks.validator
        );
    });


    // Modificar los parámetros de un ejercicio existente.
    it('debe permitir modificar un ejercicio de la rutina', async () => {
        const resultado = await useCase.execute(
            44,
            3,
            {
                ejerciciosAEditar: [
                    {
                        idEjercicio: 101,
                        nombre: 'Sombra',
                        descripcion: 'Trabajo técnico',
                        series: 5,
                        duracionSegundos: 200
                    }
                ]
            }
        );
        expect(resultado.ejercicios[0]!.series).toBe(5);
        expect(resultado.ejercicios[0]!.duracionSegundos)
            .toBe(200);
        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });

    // Un ejercicio cumplido no se puede editar: 409 y no se guarda nada.
    it('debe rechazar con 409 editar un ejercicio con cumplimiento', async () => {
        const ejercicio =
            mocks.entrenamiento.getRutinas()[1]!.getEjercicios()[0]!;
        ejercicio.completar({
            pesoRealizado: 20,
            repeticionesRealizadas: 8
        });
        const ejecucion = useCase.execute(
            45,
            3,
            {
                ejerciciosAEditar: [
                    {
                        idEjercicio: 102,
                        nombre: 'Flexiones',
                        descripcion: 'Trabajo de fuerza',
                        series: 5,
                        repeticiones: 15,
                        peso: 30
                    }
                ]
            }
        );
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.CONFLICT });
        await expect(ejecucion).rejects.toThrow('No se puede editar un ejercicio con cumplimiento registrado');
        expect(mocks.repo.update).not.toHaveBeenCalled();
        expect(ejercicio.getPesoRealizado()).toBe(20);
    });


    // No permitir editar ejercicios de otras rutinas.
    it('debe rechazar un ejercicio que no pertenece a la rutina', async () => {
        await expect(
            useCase.execute(
                44,
                3,
                {
                    ejerciciosAEditar: [
                        {
                            idEjercicio: 102,
                            nombre: 'Flexiones',
                            descripcion: 'Trabajo de fuerza',
                            series: 3,
                            repeticiones: 15
                        }
                    ]
                }
            )
        ).rejects.toThrow(EjercicioNoEncontradoException);
        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // No permitir dos operaciones incompatibles.
    it('debe impedir editar y eliminar el mismo ejercicio', async () => {

        await expect(
            useCase.execute(
                44,
                3,
                {
                    ejerciciosAEliminar: [101],

                    ejerciciosAEditar: [
                        {
                            idEjercicio: 101,
                            nombre: 'Sombra',
                            descripcion: 'Trabajo técnico',
                            series: 5,
                            duracionSegundos: 180
                        }
                    ]
                }
            )
        ).rejects.toThrow(BadRequestException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Evitar editar dos veces un mismo ejercicio.
    it('debe rechazar identificadores de edición duplicados', async () => {

        const datos = {
            idEjercicio: 101,
            nombre: 'Sombra',
            descripcion: 'Trabajo técnico',
            series: 3,
            duracionSegundos: 180
        };

        await expect(
            useCase.execute(
                44,
                3,
                {
                    ejerciciosAEditar: [datos, datos]
                }
            )
        ).rejects.toThrow(BadRequestException);
    });


    // La rutina debe conservar al menos un ejercicio.
    it('debe impedir eliminar el último ejercicio', async () => {

        await expect(
            useCase.execute(
                44,
                3,
                { ejerciciosAEliminar: [101] }
            )
        ).rejects.toThrow(RutinaSinEjerciciosException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // No permitir eliminar información de cumplimiento.
    it('debe impedir eliminar un ejercicio realizado', async () => {

        mocks.entrenamiento.getRutinas()[0]!.completar();

        await expect(
            useCase.execute(
                44,
                3,
                {
                    ejerciciosAEliminar: [101],

                    ejerciciosNuevos: [
                        {
                            nombre: 'Soga',
                            descripcion: 'Trabajo aeróbico',
                            series: 3,
                            duracionSegundos: 180
                        }
                    ]
                }
            )
        ).rejects.toThrow(DomainException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe rechazar al entrenador no responsable', async () => {

        await expect(
            useCase.execute(44, 99, {})
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe rechazar una rutina inexistente', async () => {

        mocks.repo.findByRutinaId.mockResolvedValue(null);

        await expect(
            useCase.execute(999, 3, {})
        ).rejects.toThrow(RutinaNoEncontradaException);
    });
});