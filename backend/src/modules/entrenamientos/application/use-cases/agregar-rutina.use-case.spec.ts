import { ForbiddenException } from '@nestjs/common';

import { AgregarRutinaUseCase } from
    './agregar-rutina.use-case';

import {
    Entrenamiento,
    Rutina,
    Ejercicio
} from '../../domain/entities';

import { Medida } from
    '../../../../shared/domain/value-objects';

import { RutinaSinEjerciciosException } from
    '../../domain/exceptions/rutina-sin-ejercicios.exception';

import { EntrenamientoNoEncontradoException } from
    '../exceptions/entrenamiento-no-encontrado.exception';

import {
    crearEjercicioInput
} from '../../testing/entrenamiento.fixture';

import { crearMocksEntrenamientos } from
    '../../testing/entrenamientos.mocks';


describe('AgregarRutinaUseCase - HU-05', () => {

    let mocks: ReturnType<typeof crearMocksEntrenamientos>;

    let useCase: AgregarRutinaUseCase;


    beforeEach(() => {

        mocks = crearMocksEntrenamientos();

        // Simular la persistencia de una rutina nueva.
        // PostgreSQL normalmente genera los identificadores,
        // pero en este test no utilizamos una base de datos.
        mocks.repo.update.mockImplementation(
            async (entrenamiento: Entrenamiento) => {

                let siguienteRutinaId = 46;
                let siguienteEjercicioId = 103;

                const rutinas = entrenamiento.getRutinas().map(
                    rutina => {

                        // Las rutinas existentes conservan sus datos.
                        if (rutina.getId() !== null) {
                            return rutina;
                        }

                        // Reconstruir ejercicios nuevos con IDs.
                        const ejercicios = rutina.getEjercicios().map(
                            ejercicio => {

                                const peso = ejercicio.getPeso();

                                return new Ejercicio(
                                    siguienteEjercicioId++,
                                    ejercicio.getNombre(),
                                    ejercicio.getDescripcion(),
                                    ejercicio.getRepeticiones(),
                                    ejercicio.getDuracionSegundos(),
                                    ejercicio.getSeries(),
                                    peso === null
                                        ? null
                                        : Medida.create(peso, 'peso'),
                                    false,
                                    null,
                                    null,
                                    null
                                );
                            }
                        );

                        return new Rutina(
                            siguienteRutinaId++,
                            ejercicios
                        );
                    }
                );

                // Reconstruir el entrenamiento persistido.
                return new Entrenamiento(
                    entrenamiento.getId(),
                    entrenamiento.getBoxeadorId(),
                    entrenamiento.getTipo(),
                    rutinas,
                    entrenamiento.getObjetivos(),
                    entrenamiento.getFechaInicio(),
                    entrenamiento.getFechaFin(),
                    entrenamiento.getFechaPelea(),
                    entrenamiento.getEntrenadorId()
                );
            }
        );

        useCase = new AgregarRutinaUseCase(
            mocks.repository,
            mocks.uow,
            mocks.finder,
            mocks.validator
        );
    });


    // Agregar una rutina válida al entrenamiento.
    it('debe agregar una rutina con sus ejercicios', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            {
                ejercicios: [crearEjercicioInput()]
            }
        );

        expect(resultado.idRutina).toBe(46);

        expect(resultado.entrenamientoId).toBe(21);

        expect(resultado.ejercicios).toHaveLength(1);

        expect(resultado.ejercicios[0]!.idEjercicio).toBe(103);

        expect(mocks.repo.update).toHaveBeenCalledTimes(1);
    });


    // La rutina nueva debe comenzar pendiente.
    it('debe crear ejercicios sin completar', async () => {

        const resultado = await useCase.execute(
            21,
            3,
            {
                ejercicios: [crearEjercicioInput()]
            }
        );

        expect(resultado.ejercicios[0]!.completado)
            .toBe(false);
    });


    // Cada rutina debe contener al menos un ejercicio.
    it('debe rechazar una rutina sin ejercicios', async () => {

        await expect(
            useCase.execute(
                21,
                3,
                { ejercicios: [] }
            )
        ).rejects.toThrow(RutinaSinEjerciciosException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    // Impedir modificaciones de entrenadores no autorizados.
    it('debe rechazar al entrenador no responsable', async () => {

        await expect(
            useCase.execute(
                21,
                99,
                {
                    ejercicios: [crearEjercicioInput()]
                }
            )
        ).rejects.toThrow(ForbiddenException);

        expect(mocks.repo.update).not.toHaveBeenCalled();
    });


    it('debe rechazar un entrenamiento inexistente', async () => {

        mocks.repo.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(
                999,
                3,
                {
                    ejercicios: [crearEjercicioInput()]
                }
            )
        ).rejects.toThrow(
            EntrenamientoNoEncontradoException
        );
    });
});