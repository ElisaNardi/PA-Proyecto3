import { ForbiddenException } from "@nestjs/common";

import { CategoriaPeso, Rol } from "../../../../shared/domain/enums";

import { type IUsuariosRepository } from "../../domain/ports";
import { UsuariosFactory } from "../../domain/factories";
import { Sexo } from "../../domain/enums";

import { BoxeadorNoEncontradoException } from "../exceptions";
import { BoxeadorFinder } from "../services";

import { ObtenerPerfilBoxeadorUseCase } from "./obtener-perfil-boxeador.use-case";
import type { IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";
import { MedicionesFactory } from "../../../monitoreo/domain/factories/mediciones.factory";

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
    pesoActual: null,
    envergadura: null,
    alturaInicial: 178,
    entrenadorId: ID_ENTRENADOR
};

describe('ObtenerPerfilBoxeadorUseCase', () => {
    let findById: jest.MockedFunction<IUsuariosRepository['findById']>;
    let useCase: ObtenerPerfilBoxeadorUseCase;
    let historial: jest.MockedFunction<IMedicionesRepository['findByBoxeador']>;

    beforeEach(() => {
        findById = jest.fn().mockResolvedValue(boxeador);
        const repo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail: jest.fn(),
            findById,
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene: jest.fn()
        };
        historial = jest.fn().mockResolvedValue([]);
        useCase = new ObtenerPerfilBoxeadorUseCase(new BoxeadorFinder(repo), {
            findByBoxeador: historial,
            save: jest.fn(),
            findUltimaPorBoxeadores: jest.fn()
        });
    });

    it('usa el historial cuando faltan medidas iniciales en el perfil', async () => {
        findById.mockResolvedValue(UsuariosFactory.reconstruirBoxeador({
            ...perfilEsperado,
            id: ID_BOXEADOR,
            passwordHash: 'hash',
            pesoInicial: null,
            alturaInicial: null,
            categoria: null
        }));
        const factory = new MedicionesFactory();
        historial.mockResolvedValue([
            factory.crear(ID_BOXEADOR, new Date('2025-01-01'), 80, 178, null, null, null, CategoriaPeso.SEMIPESADO),
            factory.crear(ID_BOXEADOR, new Date('2025-02-01'), 75, 179, null, 130, null, CategoriaPeso.MEDIANO)
        ]);

        await expect(useCase.execute(ID_BOXEADOR, ID_ENTRENADOR, Rol.ENTRENADOR)).resolves.toMatchObject({
            pesoInicial: 80,
            alturaInicial: 178,
            pesoActual: 75,
            envergadura: 130,
            categoria: CategoriaPeso.MEDIANO
        });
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
