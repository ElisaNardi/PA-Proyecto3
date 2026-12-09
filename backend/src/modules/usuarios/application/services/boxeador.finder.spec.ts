import { AppErrorCode } from "../../../../shared/exceptions";

import { type IUsuariosRepository } from "../../domain/ports";
import { UsuariosFactory } from "../../domain/factories";
import { Sexo } from "../../domain/enums";

import { BoxeadorEmailNoEncontradoException, BoxeadorNoEncontradoException } from "../exceptions";

import { BoxeadorFinder } from "./boxeador.finder";

const boxeador = UsuariosFactory.reconstruirBoxeador({
    id: 7,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    passwordHash: 'hash',
    entrenadorId: null,
    pesoInicial: null,
    alturaInicial: null,
    sexo: Sexo.MASCULINO,
    categoria: null
});

const entrenador = UsuariosFactory.reconstruirEntrenador({
    id: 3,
    nombre: 'Pedro',
    email: 'pedro@evobox.com',
    passwordHash: 'hash'
});

describe('BoxeadorFinder', () => {
    let findById: jest.MockedFunction<IUsuariosRepository['findById']>;
    let findByEmail: jest.MockedFunction<IUsuariosRepository['findByEmail']>;
    let finder: BoxeadorFinder;

    beforeEach(() => {
        findById = jest.fn();
        findByEmail = jest.fn();
        const repo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail,
            findById,
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene: jest.fn()
        };
        finder = new BoxeadorFinder(repo);
    });

    describe('findOrFail', () => {
        it('devuelve el boxeador encontrado por id', async () => {
            findById.mockResolvedValue(boxeador);

            await expect(finder.findOrFail(7)).resolves.toBe(boxeador);
            expect(findById).toHaveBeenCalledWith(7);
        });

        it('lanza 404 si el usuario no existe', async () => {
            findById.mockResolvedValue(null);

            const busqueda = finder.findOrFail(99);

            await expect(busqueda).rejects.toThrow(BoxeadorNoEncontradoException);
            await expect(busqueda).rejects.toMatchObject({ code: AppErrorCode.NOT_FOUND, message: 'No existe un boxeador con ese id' });
        });

        it('lanza 404 si el usuario es un entrenador', async () => {
            findById.mockResolvedValue(entrenador);

            await expect(finder.findOrFail(3)).rejects.toThrow(BoxeadorNoEncontradoException);
        });
    });

    describe('findByEmailOrFail', () => {
        it('devuelve el boxeador encontrado por email', async () => {
            findByEmail.mockResolvedValue(boxeador);

            await expect(finder.findByEmailOrFail('juan@evobox.com')).resolves.toBe(boxeador);
            expect(findByEmail).toHaveBeenCalledWith('juan@evobox.com');
        });

        it('lanza 404 si no existe un usuario con ese email', async () => {
            findByEmail.mockResolvedValue(null);

            const busqueda = finder.findByEmailOrFail('nadie@evobox.com');

            await expect(busqueda).rejects.toThrow(BoxeadorEmailNoEncontradoException);
            await expect(busqueda).rejects.toMatchObject({ code: AppErrorCode.NOT_FOUND });
        });

        it('lanza 404 si el email es de un entrenador', async () => {
            findByEmail.mockResolvedValue(entrenador);

            await expect(finder.findByEmailOrFail('pedro@evobox.com')).rejects.toThrow(BoxeadorEmailNoEncontradoException);
        });
    });
});
