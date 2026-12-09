import { ForbiddenException } from "@nestjs/common";

import { AppErrorCode } from "../../../../shared/exceptions";

import { type IUsuariosRepository } from "../../domain/ports";
import { UsuariosFactory } from "../../domain/factories";
import { Boxeador } from "../../domain/entities";
import { Sexo } from "../../domain/enums";

import { BoxeadorEmailNoEncontradoException, BoxeadorYaVinculadoException } from "../exceptions";
import { BoxeadorFinder } from "../services";

import { VincularBoxeadorAEntrenadorUseCase } from "./vincular-boxeador-a-entrenador.use-case";

const crearBoxeador = (entrenadorId: number | null): Boxeador => UsuariosFactory.reconstruirBoxeador({
    id: 7,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    passwordHash: 'hash',
    entrenadorId,
    pesoInicial: null,
    alturaInicial: null,
    sexo: Sexo.MASCULINO,
    categoria: null
});

describe('VincularBoxeadorAEntrenadorUseCase', () => {
    let findByEmail: jest.MockedFunction<IUsuariosRepository['findByEmail']>;
    let vincularEntrenadorSiNoTiene: jest.MockedFunction<IUsuariosRepository['vincularEntrenadorSiNoTiene']>;
    let save: jest.MockedFunction<IUsuariosRepository['save']>;
    let useCase: VincularBoxeadorAEntrenadorUseCase;

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-11-04T15:00:00Z'));
        findByEmail = jest.fn();
        vincularEntrenadorSiNoTiene = jest.fn().mockResolvedValue(true);
        save = jest.fn();
        const repo: IUsuariosRepository = {
            save,
            findByEmail,
            findById: jest.fn(),
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene
        };
        useCase = new VincularBoxeadorAEntrenadorUseCase(repo, new BoxeadorFinder(repo));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('vincula con la operación condicional cuando affected es 1', async () => {
        findByEmail.mockResolvedValue(crearBoxeador(null));

        const respuesta = await useCase.execute(3, 3, { email: 'juan@evobox.com' });

        expect(findByEmail).toHaveBeenCalledWith('juan@evobox.com');
        expect(vincularEntrenadorSiNoTiene).toHaveBeenCalledWith(7, 3);
        expect(save).not.toHaveBeenCalled();
        expect(respuesta).toEqual({
            idEntrenador: 3,
            idBoxeador: 7,
            vinculadoEl: '2026-11-04'
        });
    });

    it('lanza 409 si la operación condicional no afecta filas (ya tiene entrenador)', async () => {
        findByEmail.mockResolvedValue(crearBoxeador(null));
        vincularEntrenadorSiNoTiene.mockResolvedValue(false);

        const ejecucion = useCase.execute(3, 3, { email: 'juan@evobox.com' });

        await expect(ejecucion).rejects.toBeInstanceOf(BoxeadorYaVinculadoException);
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.CONFLICT });
        await expect(ejecucion).rejects.toThrow('El boxeador ya tiene un entrenador asignado');
    });

    it('lanza 404 si el email no existe', async () => {
        findByEmail.mockResolvedValue(null);

        const ejecucion = useCase.execute(3, 3, { email: 'nadie@evobox.com' });

        await expect(ejecucion).rejects.toBeInstanceOf(BoxeadorEmailNoEncontradoException);
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.NOT_FOUND });
        await expect(ejecucion).rejects.toThrow('No existe un boxeador con ese email');
        expect(vincularEntrenadorSiNoTiene).not.toHaveBeenCalled();
    });

    it('lanza 404 si el email es de un entrenador', async () => {
        findByEmail.mockResolvedValue(UsuariosFactory.reconstruirEntrenador({
            id: 4,
            nombre: 'Pedro',
            email: 'pedro@evobox.com',
            passwordHash: 'hash'
        }));

        const ejecucion = useCase.execute(3, 3, { email: 'pedro@evobox.com' });

        await expect(ejecucion).rejects.toBeInstanceOf(BoxeadorEmailNoEncontradoException);
        expect(vincularEntrenadorSiNoTiene).not.toHaveBeenCalled();
    });

    it('lanza 403 si el entrenador de la ruta no es el autenticado', async () => {
        await expect(useCase.execute(3, 9, { email: 'juan@evobox.com' })).rejects.toBeInstanceOf(ForbiddenException);
        expect(findByEmail).not.toHaveBeenCalled();
        expect(vincularEntrenadorSiNoTiene).not.toHaveBeenCalled();
    });
});
