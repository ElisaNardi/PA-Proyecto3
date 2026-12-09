import { ForbiddenException } from "@nestjs/common";

import { type IUnitOfWork } from "../../../../shared/application/unit-of-work";
import { AppErrorCode } from "../../../../shared/exceptions";

import { type ILesionesRepository } from "../../domain/ports";
import { LesionesFactory } from "../../domain/factories";
import { Lesion } from "../../domain/entities";
import { EstadoLesion, Gravedad } from "../../domain/enums";
import { FechaLesionFuturaException } from "../../domain/exceptions";

import { RegistrarLesionDto } from "../dtos";

import { RegistrarLesionUseCase } from "./registrar-lesion.use-case";

const AHORA = new Date('2026-11-04T15:00:00Z');
const ID_BOXEADOR = 7;

const crearDto = (fecha = '2026-10-20'): RegistrarLesionDto => ({
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    fecha
});

const dto = crearDto();

// Simula el repositorio real: devuelve la lesión con ids asignados.
const conIds = (lesion: Lesion): Lesion => LesionesFactory.reconstruir({
    id: 5,
    boxeadorId: lesion.getBoxeadorId(),
    zona: lesion.getZona(),
    descripcion: lesion.getDescripcion(),
    gravedad: lesion.getGravedad(),
    fecha: lesion.getFecha(),
    cambiosEstado: lesion.getCambiosEstado().map((c, i) => ({
        id: i + 1,
        estadoAnterior: c.getEstadoAnterior(),
        estadoActual: c.getEstadoActual(),
        fecha: c.getFecha()
    }))
});

describe('RegistrarLesionUseCase', () => {
    let save: jest.MockedFunction<ILesionesRepository['save']>;
    let enTransaccion: boolean;
    let guardadoEnTransaccion: boolean | undefined;
    let useCase: RegistrarLesionUseCase;

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(AHORA);
        enTransaccion = false;
        guardadoEnTransaccion = undefined;
        save = jest.fn(async (lesion) => {
            guardadoEnTransaccion = enTransaccion;
            return conIds(lesion);
        });
        const repo: ILesionesRepository = {
            save,
            findById: jest.fn(),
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
        useCase = new RegistrarLesionUseCase(repo, uow, 'America/Argentina/Buenos_Aires');
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('lanza 403 si el boxeador de la ruta no es el autenticado, sin guardar', async () => {
        await expect(useCase.execute(ID_BOXEADOR, 8, dto)).rejects.toThrow(ForbiddenException);
        expect(save).not.toHaveBeenCalled();
    });

    it('lanza FechaLesionFuturaException si la fecha es futura, sin guardar', async () => {
        const ejecucion = useCase.execute(ID_BOXEADOR, ID_BOXEADOR, crearDto('2026-11-05'));

        await expect(ejecucion).rejects.toThrow(FechaLesionFuturaException);
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.INVALID_INPUT });
        expect(save).not.toHaveBeenCalled();
    });

    it('guarda dentro de la transacción una lesión nueva ACTIVA con los datos y la fecha del DTO', async () => {
        await useCase.execute(ID_BOXEADOR, ID_BOXEADOR, dto);

        expect(save).toHaveBeenCalledTimes(1);
        expect(guardadoEnTransaccion).toBe(true);

        const guardada = save.mock.calls[0][0];
        expect(guardada.getId()).toBeNull();
        expect(guardada.getBoxeadorId()).toBe(ID_BOXEADOR);
        expect(guardada.getZona()).toBe('HOMBRO');
        expect(guardada.getDescripcion()).toBe('Molestia al levantar el brazo');
        expect(guardada.getGravedad()).toBe(Gravedad.MODERADA);
        expect(guardada.getFecha()).toEqual(new Date('2026-10-20'));
        expect(guardada.getEstadoActual()).toBe(EstadoLesion.ACTIVA);

        const cambios = guardada.getCambiosEstado();
        expect(cambios).toHaveLength(1);
        expect(cambios[0].getEstadoAnterior()).toBeNull();
        expect(cambios[0].getEstadoActual()).toBe(EstadoLesion.ACTIVA);
        expect(cambios[0].getFecha()).toEqual(new Date('2026-10-20'));
    });

    it('acepta una lesión con la fecha de hoy', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, crearDto('2026-11-04'))).resolves.toMatchObject({
            estado: EstadoLesion.ACTIVA,
            fecha: '2026-11-04'
        });
    });

    describe('"hoy" en la zona horaria configurada (22:00 en Argentina = 01:00 UTC del día siguiente)', () => {
        beforeEach(() => {
            jest.setSystemTime(new Date('2026-11-05T01:00:00Z'));
        });

        it('acepta la fecha de hoy según Argentina aunque en UTC ya sea mañana', async () => {
            await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, crearDto('2026-11-04'))).resolves.toMatchObject({ fecha: '2026-11-04' });
        });

        it('rechaza la fecha de mañana según Argentina aunque en UTC sea hoy', async () => {
            await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, crearDto('2026-11-05'))).rejects.toThrow(FechaLesionFuturaException);
            expect(save).not.toHaveBeenCalled();
        });
    });

    it('devuelve la lesión guardada mapeada', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, dto)).resolves.toEqual({
            idLesion: 5,
            zona: 'HOMBRO',
            descripcion: 'Molestia al levantar el brazo',
            gravedad: Gravedad.MODERADA,
            estado: EstadoLesion.ACTIVA,
            fecha: '2026-10-20'
        });
    });
});
