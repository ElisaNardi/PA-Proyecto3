import type { IUnitOfWork } from
    '../../../shared/application/unit-of-work';

import type { IEntrenamientosRepository } from
    '../domain/ports/entrenamientos-repository.port';

import { BoxeadorFinder } from
    '../../usuarios/application/services';

import { EntrenamientoFinder } from
    '../application/services/entrenamiento.finder';

import { AccesoEntrenamientoValidator } from
    '../application/services/acceso-entrenamiento.validator';

import { AdvertenciasLesionesService } from
    '../application/services/advertencias-lesiones.service';

import { Entrenamiento, Objetivo } from '../domain/entities';

import { crearEntrenamientoDePrueba } from
    './entrenamiento.fixture';


// Crear las dependencias simuladas necesarias para los tests.
// Cada llamada genera mocks nuevos e independientes.

export function crearMocksEntrenamientos() {

    const entrenamiento = crearEntrenamientoDePrueba();

    // Mock del repositorio: evita utilizar PostgreSQL.
    const repo = {
        save: jest.fn(),
        findById: jest.fn(),
        saveObjetivo: jest.fn(),
        findByBoxeadorId: jest.fn(),
        findByRutinaId: jest.fn(),
        update: jest.fn()
    };

    // Simular las búsquedas del repositorio.
    repo.findById.mockResolvedValue(entrenamiento);

    repo.findByRutinaId.mockResolvedValue(entrenamiento);

    repo.findByBoxeadorId.mockResolvedValue([
        entrenamiento
    ]);

    // Simular la actualización de un entrenamiento.
    repo.update.mockImplementation(
        async (objeto: Entrenamiento) => objeto
    );

    // Simular el guardado de objetivos.
    // Si el objetivo es nuevo, asignar un ID de prueba.
    repo.saveObjetivo.mockImplementation(
        async (
            _entrenamientoId: number,
            objetivo: Objetivo
        ) => new Objetivo(
            objetivo.getId() ?? 10,
            objetivo.getDescripcion(),
            Objetivo.construirPeso(
                objetivo.getPesoObjetivo()
            )
        )
    );

    // Mock del Finder perteneciente al módulo Usuarios.
    const boxeadorFinder = {
        findOrFail: jest.fn()
    };

    // Simular que el boxeador pertenece al entrenador 3.
    boxeadorFinder.findOrFail.mockResolvedValue({
        getEntrenadorId: () => 3
    });

    // Mock del servicio de advertencias.
    const advertenciasService = {
        obtener: jest.fn().mockResolvedValue([])
    };

    // Unit of Work simulado.
    // Ejecuta la función sin iniciar una transacción real.
    const uow: IUnitOfWork = {
        runInTransaction: async <T>(
            work: () => Promise<T>
        ): Promise<T> => work()
    };

    const repository = repo as IEntrenamientosRepository;

    // Utilizamos el Finder real de entrenamientos.
    const finder = new EntrenamientoFinder(repository);

    // Utilizamos el Validator real para probar los permisos.
    const validator = new AccesoEntrenamientoValidator(
        boxeadorFinder as unknown as BoxeadorFinder
    );

    const advertencias =
        advertenciasService as unknown as AdvertenciasLesionesService;

    // Devolver todos los componentes para reutilizarlos
    // desde los distintos archivos de testing.
    return {
        entrenamiento,
        repo,
        repository,
        boxeadorFinder,
        advertenciasService,
        advertencias,
        uow,
        finder,
        validator
    };
}