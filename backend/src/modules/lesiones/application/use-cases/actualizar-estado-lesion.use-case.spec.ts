import { ForbiddenException } from "@nestjs/common";

import { type IUnitOfWork } from "../../../../shared/application/unit-of-work";
import { AppErrorCode } from "../../../../shared/exceptions";

import { type ILesionesRepository } from "../../domain/ports";
import { LesionesFactory } from "../../domain/factories";
import { Lesion } from "../../domain/entities";
import { EstadoLesion, Gravedad } from "../../domain/enums";
import { LesionYaEnEseEstadoException } from "../../domain/exceptions";
import { ReconstruirCambioEstado } from "../../domain/inputs";

import { LesionNoEncontradaException } from "../exceptions";

import { ActualizarEstadoLesionUseCase } from "./actualizar-estado-lesion.use-case";

const AHORA = new Date('2026-11-04T15:00:00Z');
const ID_BOXEADOR = 7;

const CAMBIO_INICIAL: ReconstruirCambioEstado = {
    id: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-20T10:00:00Z')
};
const CAMBIO_RECUPERADA: ReconstruirCambioEstado = {
    id: 2, estadoAnterior: EstadoLesion.ACTIVA, estadoActual: EstadoLesion.RECUPERADA, fecha: new Date('2026-10-25T10:00:00Z')
};

const crearLesion = (cambiosEstado: ReconstruirCambioEstado[]): Lesion => LesionesFactory.reconstruir({
    id: 5,
    boxeadorId: ID_BOXEADOR,
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    fecha: new Date('2026-10-20'),
    cambiosEstado
});

// Simula el repositorio real: asigna id a los cambios nuevos.
const conIds = (lesion: Lesion): Lesion => LesionesFactory.reconstruir({
    id: lesion.getId()!,
    boxeadorId: lesion.getBoxeadorId(),
    zona: lesion.getZona(),
    descripcion: lesion.getDescripcion(),
    gravedad: lesion.getGravedad(),
    fecha: lesion.getFecha(),
    cambiosEstado: lesion.getCambiosEstado().map((c, i) => ({
        id: c.getId() ?? 100 + i,
        estadoAnterior: c.getEstadoAnterior(),
        estadoActual: c.getEstadoActual(),
        fecha: c.getFecha()
    }))
});

describe('ActualizarEstadoLesionUseCase', () => {
    let findById: jest.MockedFunction<ILesionesRepository['findById']>;
    let save: jest.MockedFunction<ILesionesRepository['save']>;
    let enTransaccion: boolean;
    let guardadoEnTransaccion: boolean | undefined;
    let leidoEnTransaccion: boolean | undefined;
    let llamadas: string[];
    let useCase: ActualizarEstadoLesionUseCase;

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(AHORA);
        enTransaccion = false;
        guardadoEnTransaccion = undefined;
        leidoEnTransaccion = undefined;
        llamadas = [];
        findById = jest.fn(async (_id: number, _bloquear?: boolean) => {
            leidoEnTransaccion = enTransaccion;
            llamadas.push('findById');
            return crearLesion([CAMBIO_INICIAL]);
        });
        save = jest.fn(async (lesion) => {
            llamadas.push('save');
            guardadoEnTransaccion = enTransaccion;
            return conIds(lesion);
        });
        const repo: ILesionesRepository = {
            save,
            findById,
            findByBoxeadorId: jest.fn()
        };
        const uow: IUnitOfWork = {
            runInTransaction: async (work) => {
                enTransaccion = true;
                try {
                    return await work();
                } finally {
                    enTransaccion = false;
                }
            }
        };
        useCase = new ActualizarEstadoLesionUseCase(repo, uow);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('lanza 404 si la lesión no existe, sin guardar', async () => {
        findById.mockResolvedValue(null);

        const ejecucion = useCase.execute(99, ID_BOXEADOR, { estado: EstadoLesion.RECUPERADA });

        await expect(ejecucion).rejects.toThrow(LesionNoEncontradaException);
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.NOT_FOUND });
        expect(findById).toHaveBeenCalledWith(99, true);
        expect(save).not.toHaveBeenCalled();
    });

    it('lanza 403 si el autenticado no es el dueño de la lesión, sin guardar', async () => {
        await expect(useCase.execute(5, 8, { estado: EstadoLesion.RECUPERADA })).rejects.toThrow(ForbiddenException);
        expect(save).not.toHaveBeenCalled();
    });

    it('pasa una lesión ACTIVA a RECUPERADA', async () => {
        await useCase.execute(5, ID_BOXEADOR, { estado: EstadoLesion.RECUPERADA });

        const guardada = save.mock.calls[0][0];
        expect(guardada.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        const nuevo = guardada.getCambiosEstado()[1];
        expect(nuevo.getEstadoAnterior()).toBe(EstadoLesion.ACTIVA);
        expect(nuevo.getEstadoActual()).toBe(EstadoLesion.RECUPERADA);
        expect(nuevo.getFecha()).toEqual(AHORA);
    });

    it('pasa una lesión RECUPERADA a ACTIVA', async () => {
        findById.mockResolvedValue(crearLesion([CAMBIO_INICIAL, CAMBIO_RECUPERADA]));

        await useCase.execute(5, ID_BOXEADOR, { estado: EstadoLesion.ACTIVA });

        const guardada = save.mock.calls[0][0];
        expect(guardada.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        const nuevo = guardada.getCambiosEstado()[2];
        expect(nuevo.getEstadoAnterior()).toBe(EstadoLesion.RECUPERADA);
        expect(nuevo.getEstadoActual()).toBe(EstadoLesion.ACTIVA);
    });

    it.each([
        ['ACTIVA', [CAMBIO_INICIAL], EstadoLesion.ACTIVA],
        ['RECUPERADA', [CAMBIO_INICIAL, CAMBIO_RECUPERADA], EstadoLesion.RECUPERADA]
    ])('lanza 409 si la lesión ya está %s, sin guardar', async (_, cambios, estado) => {
        findById.mockResolvedValue(crearLesion(cambios));

        const ejecucion = useCase.execute(5, ID_BOXEADOR, { estado });

        await expect(ejecucion).rejects.toThrow(LesionYaEnEseEstadoException);
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.CONFLICT });
        expect(save).not.toHaveBeenCalled();
    });

    it('lee la lesión con bloqueo de escritura, dentro de la transacción y antes de guardar', async () => {
        await useCase.execute(5, ID_BOXEADOR, { estado: EstadoLesion.RECUPERADA });

        expect(findById).toHaveBeenCalledWith(5, true);
        expect(leidoEnTransaccion).toBe(true);
        expect(llamadas).toEqual(['findById', 'save']);
    });

    it('el chequeo "ya está en ese estado" ocurre sobre la lectura bloqueada (dentro de la transacción)', async () => {
        findById.mockImplementation(async () => {
            leidoEnTransaccion = enTransaccion;
            return crearLesion([CAMBIO_INICIAL, CAMBIO_RECUPERADA]);
        });

        await expect(useCase.execute(5, ID_BOXEADOR, { estado: EstadoLesion.RECUPERADA })).rejects.toThrow(LesionYaEnEseEstadoException);
        expect(leidoEnTransaccion).toBe(true);
        expect(findById).toHaveBeenCalledWith(5, true);
    });

    it('guarda dentro de la transacción', async () => {
        await useCase.execute(5, ID_BOXEADOR, { estado: EstadoLesion.RECUPERADA });

        expect(save).toHaveBeenCalledTimes(1);
        expect(guardadoEnTransaccion).toBe(true);
    });

    it('devuelve el id, el estado nuevo y el historial completo de la lesión guardada', async () => {
        await expect(useCase.execute(5, ID_BOXEADOR, { estado: EstadoLesion.RECUPERADA })).resolves.toEqual({
            idLesion: 5,
            estado: EstadoLesion.RECUPERADA,
            cambios: [
                { idCambioEstadoLesion: 1, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: '2026-10-20' },
                { idCambioEstadoLesion: 101, estadoAnterior: EstadoLesion.ACTIVA, estadoActual: EstadoLesion.RECUPERADA, fecha: '2026-11-04' }
            ]
        });
    });
});
