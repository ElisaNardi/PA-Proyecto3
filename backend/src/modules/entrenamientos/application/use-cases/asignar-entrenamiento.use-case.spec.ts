import { ForbiddenException } from '@nestjs/common';
import {AsignarEntrenamientoUseCase } from './asignar-entrenamiento.use-case';
import { AsignarEntrenamientoDto} from '../dtos/asignar-entrenamiento.dto';
import { TipoEntrenamiento } from '../../domain/enums';
import {Entrenamiento, Rutina, Ejercicio, Objetivo} from '../../domain/entities';
import type {IEntrenamientosRepository} from '../../domain/ports/entrenamientos-repository.port';
import type {IUnitOfWork} from '../../../../shared/application/unit-of-work';
import {BoxeadorFinder} from '../../../usuarios/application/services';
import {BoxeadorNoEncontradoException} from '../../../usuarios/application/exceptions';
import {LesionesFacade} from '../../../lesiones/application/facades';
import {EntrenamientoSinRutinasException} from '../../domain/exceptions/entrenamiento-sin-rutinas.exception';
import { Rol } from '../../../../shared/domain/enums';
import { EstadoLesion } from '../../../lesiones/domain/enums';

function crearDto(): AsignarEntrenamientoDto {
    return {
        boxeadorId: 7,
        tipoEntrenamiento: TipoEntrenamiento.PRE_PELEA,
        fechaInicio: '2026-11-01',
        fechaFin: '2026-11-20',
        fechaPelea: '2026-11-22',
        rutinas: [
            {
                ejercicios: [
                    {
                        nombre: 'Sombra',
                        descripcion: 'Tres rounds',
                        series: 3,
                        repeticiones: null,
                        duracionSegundos: 180,
                        peso: null
                    }
                ]
            }
        ]
    };
}


describe('AsignarEntrenamientoUseCase', () => {
    const repo = {
        save: jest.fn()
    };
    const finder = {
        findOrFail: jest.fn()
    };
    const lesionesFacade = {
        consultarLesiones: jest.fn()
    };
    const uow: IUnitOfWork = {
        runInTransaction: async <T>(
            work: () => Promise<T>
        ): Promise<T> => work()
    };
    let useCase: AsignarEntrenamientoUseCase;
    beforeEach(() => { //Jest ejecuta este bloque antes de cada prueba
        jest.resetAllMocks();
        useCase = new AsignarEntrenamientoUseCase(
            repo as unknown as IEntrenamientosRepository,
            uow,
            finder as unknown as BoxeadorFinder,
            lesionesFacade as unknown as LesionesFacade
        );
        finder.findOrFail.mockResolvedValue({ //Configura el resultado exitoso de un método asincrónico
            getEntrenadorId: () => 3
        });
        lesionesFacade.consultarLesiones
            .mockResolvedValue([]); 
        repo.save.mockImplementation(
            async (entrenamiento: Entrenamiento) => {

                const rutinasGuardadas =
                    entrenamiento.getRutinas().map(
                        (rutina, indiceRutina) => {

                            const ejerciciosGuardados =
                                rutina.getEjercicios().map(
                                    (ejercicio, indiceEjercicio) =>
                                        new Ejercicio(
                                            101 + indiceRutina * 100 + indiceEjercicio,
                                            ejercicio.getNombre(),
                                            ejercicio.getDescripcion(),
                                            ejercicio.getRepeticiones(),
                                            ejercicio.getDuracionSegundos(),
                                            ejercicio.getSeries(),
                                            null,
                                            false,
                                            null,
                                            null,
                                            null
                                        )
                                );

                            return new Rutina(
                                44 + indiceRutina,
                                ejerciciosGuardados
                            );
                        }
                    );

                return new Entrenamiento(
                    21,
                    entrenamiento.getBoxeadorId(),
                    entrenamiento.getTipo(),
                    rutinasGuardadas,
                    entrenamiento.getObjetivos().map((objetivo, indice) => new Objetivo(
                        201 + indice, objetivo.getDescripcion(), Objetivo.construirPeso(objetivo.getPesoObjetivo())
                    )),
                    entrenamiento.getFechaInicio(),
                    entrenamiento.getFechaFin(),
                    entrenamiento.getFechaPelea()
                );
            }
        );
    });

    it('debe asignar un entrenamiento válido', async () => {
        const dto = crearDto();
        const resultado = await useCase.execute(3, dto);
        expect(resultado.idEntrenamiento).toBe(21);
        expect(resultado.rutinas).toHaveLength(1);
        expect(resultado.rutinas[0]!.idRutina).toBe(44);
        expect(resultado.rutinas[0]!.ejercicios[0]!.idEjercicio)
            .toBe(101);
        expect(resultado.advertencias).toEqual([]);
        expect(repo.save).toHaveBeenCalledTimes(1);
        expect(repo.save).toHaveBeenCalledWith(
            expect.any(Entrenamiento)
        );
        expect(repo.save.mock.calls[0]?.[0].getEntrenadorId()).toBe(3);
    });

    it('asigna objetivos con o sin peso en el mismo guardado', async () => {
        // crearDto() devuelve un objeto plano tipado como el DTO; Object.assign evita el spread sobre "instancia".
        const dto = Object.assign(crearDto(), {
            objetivos: [{ descripcion: 'Mejorar técnica' }, { descripcion: 'Objetivo de pesaje', pesoObjetivo: 75 }]
        });
        const resultado = await useCase.execute(3, dto);

        expect(repo.save).toHaveBeenCalledTimes(1);
        expect(resultado.objetivos).toEqual([
            { idObjetivo: 201, descripcion: 'Mejorar técnica', pesoObjetivo: null },
            { idObjetivo: 202, descripcion: 'Objetivo de pesaje', pesoObjetivo: 75 }
        ]);
    });


    it('debe rechazar un boxeador inexistente', async () => {
        finder.findOrFail.mockRejectedValue( //Simula una promesa rechazada
            new BoxeadorNoEncontradoException()
        );
        await expect(
            useCase.execute(3, crearDto())
        ).rejects.toThrow(BoxeadorNoEncontradoException); //Comprueba que una operación asincrónica termine lanzando la excepción esperada
        expect(repo.save).not.toHaveBeenCalled();
        expect(lesionesFacade.consultarLesiones)
            .not.toHaveBeenCalled();
    });


    it('debe rechazar un boxeador no vinculado', async () => {
        finder.findOrFail.mockResolvedValue({
            getEntrenadorId: () => 99
        });
        await expect(
            useCase.execute(3, crearDto())
        ).rejects.toThrow(ForbiddenException);
        expect(repo.save).not.toHaveBeenCalled();
    });


    it('debe advertir lesiones sin impedir el guardado', async () => {
        lesionesFacade.consultarLesiones.mockResolvedValue([
            {
                idLesion: 5,
                zona: 'HOMBRO',
                estado: EstadoLesion.ACTIVA
            }
        ]);
        const resultado =
            await useCase.execute(3, crearDto());
        expect(resultado.advertencias).toEqual([
            {
                tipo: 'LESION_ACTIVA',
                lesionId: 5,
                zona: 'HOMBRO',
                mensaje: 'El boxeador tiene una lesión activa en hombro.',
                cantidadLesiones: 1
            }
        ]);
        expect(lesionesFacade.consultarLesiones)
            .toHaveBeenCalledWith(
                7,
                3,
                Rol.ENTRENADOR,
                EstadoLesion.ACTIVA
            );
        expect(repo.save).toHaveBeenCalledTimes(1); //Verifica cuántas veces fue llamado nuestro mock
    });


    it('no debe guardar un entrenamiento sin rutinas', async () => {
        const dto = crearDto();
        dto.rutinas = [];
        await expect(
            useCase.execute(3, dto)
        ).rejects.toThrow(EntrenamientoSinRutinasException);
        expect(repo.save).not.toHaveBeenCalled(); //Comprueba que no se haya intentado guardar información
    });


    it('debe propagar los errores de persistencia', async () => {
        repo.save.mockRejectedValue(
            new Error('Error de base de datos')
        );
        await expect(
            useCase.execute(3, crearDto())
        ).rejects.toThrow('Error de base de datos');
    });
});
