import { Rol } from "../../../../shared/domain/enums";

import { UsuariosFactory } from "../../domain/factories";

import { UsuarioNoEncontradoException } from "../exceptions";

import { ObtenerPerfilUsuarioUseCase } from "./obtener-perfil-usuario.use-case";

describe('ObtenerPerfilUsuarioUseCase', () => {
    const findById = jest.fn();
    const findByBoxeador = jest.fn();
    const useCase = new ObtenerPerfilUsuarioUseCase(
        { findById, save: jest.fn(), findByEmail: jest.fn(), findBoxeadoresByEntrenador: jest.fn(), vincularEntrenadorSiNoTiene: jest.fn() },
        { findByBoxeador, save: jest.fn(), findUltimaPorBoxeadores: jest.fn() }
    );

    beforeEach(() => jest.resetAllMocks());

    it('devuelve el perfil de un entrenador sin datos de boxeador', async () => {
        findById.mockResolvedValue(UsuariosFactory.reconstruirEntrenador({ id: 3, nombre: 'Pedro', email: 'pedro@evobox.com', passwordHash: 'h' }));

        await expect(useCase.execute(3)).resolves.toEqual({
            idUsuario: 3, nombre: 'Pedro', email: 'pedro@evobox.com', rol: Rol.ENTRENADOR, sexo: null, categoria: null,
            pesoInicial: null, pesoActual: null, envergadura: null, alturaInicial: null, entrenadorId: null
        });
        expect(findByBoxeador).not.toHaveBeenCalled();
    });

    it('lanza 404 si el usuario del token ya no existe', async () => {
        findById.mockResolvedValue(null);

        await expect(useCase.execute(99)).rejects.toThrow(UsuarioNoEncontradoException);
    });
});
