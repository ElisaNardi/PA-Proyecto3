import { ForbiddenException } from "@nestjs/common";

import { CategoriaPeso, Rol } from "../../../../shared/domain/enums";

import { type IUsuariosRepository } from "../../domain/ports";
import { UsuariosFactory } from "../../domain/factories";
import { Sexo } from "../../domain/enums";

import { BoxeadorNoEncontradoException } from "../exceptions";
import { BoxeadorFinder } from "../services";

import { ObtenerPerfilBoxeadorUseCase } from "./obtener-perfil-boxeador.use-case";

const ID_BOXEADOR = 7;
const ID_ENTRENADOR = 3;

const boxeador = UsuariosFactory.reconstruirBoxeador({
    id: ID_BOXEADOR,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    passwordHash: 'hash',
    entrenadorId: ID_ENTRENADOR,
    pesoInicial: 72.5,
    alturaInicial: 178,
    sexo: Sexo.MASCULINO,
    categoria: CategoriaPeso.WELTER
});

const perfilEsperado = {
    idBoxeador: ID_BOXEADOR,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    sexo: Sexo.MASCULINO,
    categoria: CategoriaPeso.WELTER,
    pesoInicial: 72.5,
    alturaInicial: 178,
    entrenadorId: ID_ENTRENADOR
};

describe('ObtenerPerfilBoxeadorUseCase', () => {
    let findById: jest.MockedFunction<IUsuariosRepository['findById']>;
    let useCase: ObtenerPerfilBoxeadorUseCase;

    beforeEach(() => {
        findById = jest.fn().mockResolvedValue(boxeador);
        const repo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail: jest.fn(),
            findById,
            findBoxeadoresByEntrenador: jest.fn()
        };
        useCase = new ObtenerPerfilBoxeadorUseCase(new BoxeadorFinder(repo));
    });

    it('devuelve el perfil al boxeador dueño', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR)).resolves.toEqual(perfilEsperado);
        expect(findById).toHaveBeenCalledWith(ID_BOXEADOR);
    });

    it('devuelve el perfil al entrenador vinculado', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_ENTRENADOR, Rol.ENTRENADOR)).resolves.toEqual(perfilEsperado);
    });

    it('lanza 404 si el boxeador no existe', async () => {
        findById.mockResolvedValue(null);

        await expect(useCase.execute(99, ID_BOXEADOR, Rol.BOXEADOR)).rejects.toThrow(BoxeadorNoEncontradoException);
    });

    it('lanza 403 a otro boxeador', async () => {
        await expect(useCase.execute(ID_BOXEADOR, 8, Rol.BOXEADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 a un entrenador no vinculado', async () => {
        await expect(useCase.execute(ID_BOXEADOR, 4, Rol.ENTRENADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 si el id coincide con el del boxeador pero el rol es ENTRENADOR', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.ENTRENADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 si el id coincide con el del entrenador pero el rol es BOXEADOR', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_ENTRENADOR, Rol.BOXEADOR)).rejects.toThrow(ForbiddenException);
    });
});
