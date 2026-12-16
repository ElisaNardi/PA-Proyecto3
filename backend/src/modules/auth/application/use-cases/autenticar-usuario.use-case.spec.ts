import { UnauthorizedException } from "@nestjs/common";

import { Rol } from "../../../../shared/domain/enums";

import { type IUsuariosRepository } from "../../../usuarios/domain/ports";
import { UsuariosFactory } from "../../../usuarios/domain/factories";
import { Sexo } from "../../../usuarios/domain/enums";

import { type IGeneradorToken, type IHasher } from "../ports";

import { AutenticarUsuarioUseCase, HASH_FICTICIO } from "./autenticar-usuario.use-case";

const boxeador = UsuariosFactory.reconstruirBoxeador({
    id: 7,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    passwordHash: 'hash-guardado',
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
    passwordHash: 'hash-entrenador'
});

describe('AutenticarUsuarioUseCase', () => {
    let findByEmail: jest.MockedFunction<IUsuariosRepository['findByEmail']>;
    let compararPassword: jest.MockedFunction<IHasher['compararPassword']>;
    let generar: jest.MockedFunction<IGeneradorToken['generar']>;
    let useCase: AutenticarUsuarioUseCase;

    beforeEach(() => {
        findByEmail = jest.fn().mockResolvedValue(boxeador);
        compararPassword = jest.fn().mockResolvedValue(true);
        generar = jest.fn().mockReturnValue('jwt.token.firmado');

        const repo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail,
            findById: jest.fn(),
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene: jest.fn()
        };
        const hasher: IHasher = {
            hashearPassword: jest.fn(),
            compararPassword
        };
        const generadorToken: IGeneradorToken = { generar };

        useCase = new AutenticarUsuarioUseCase(repo, hasher, generadorToken);
    });

    it('lanza 401 si el email no existe y compara igual contra el hash ficticio, sin firmar', async () => {
        findByEmail.mockResolvedValue(null);

        await expect(useCase.execute({ email: 'nadie@evobox.com', password: 'secreta123' })).rejects.toThrow(UnauthorizedException);
        expect(findByEmail).toHaveBeenCalledWith('nadie@evobox.com');
        expect(compararPassword).toHaveBeenCalledTimes(1);
        expect(compararPassword).toHaveBeenCalledWith('secreta123', HASH_FICTICIO);
        expect(generar).not.toHaveBeenCalled();
    });

    it('el hash ficticio es un hash bcrypt válido (cost 10) para que la comparación cueste lo mismo', () => {
        expect(HASH_FICTICIO).toMatch(/^\$2[aby]\$10\$[./A-Za-z0-9]{53}$/);
    });

    it('lanza 401 si la password es inválida, sin firmar', async () => {
        compararPassword.mockResolvedValue(false);

        await expect(useCase.execute({ email: 'juan@evobox.com', password: 'incorrecta' })).rejects.toThrow(UnauthorizedException);
        expect(compararPassword).toHaveBeenCalledWith('incorrecta', 'hash-guardado');
        expect(generar).not.toHaveBeenCalled();
    });

    it('compara la password recibida contra el hash guardado', async () => {
        await useCase.execute({ email: 'juan@evobox.com', password: 'secreta123' });

        expect(compararPassword).toHaveBeenCalledWith('secreta123', 'hash-guardado');
    });

    it('genera el token con el id y el rol y lo devuelve junto al usuario', async () => {
        const respuesta = await useCase.execute({ email: 'juan@evobox.com', password: 'secreta123' });

        expect(generar).toHaveBeenCalledWith({ idUsuario: 7, rol: Rol.BOXEADOR });
        expect(respuesta).toEqual({
            accessToken: 'jwt.token.firmado',
            usuario: {
                idUsuario: 7,
                nombre: 'Juan',
                rol: Rol.BOXEADOR
            }
        });
    });

    it('genera el token con el rol ENTRENADOR para un entrenador', async () => {
        findByEmail.mockResolvedValue(entrenador);

        const respuesta = await useCase.execute({ email: 'pedro@evobox.com', password: 'secreta123' });

        expect(generar).toHaveBeenCalledWith({ idUsuario: 3, rol: Rol.ENTRENADOR });
        expect(respuesta.usuario).toEqual({ idUsuario: 3, nombre: 'Pedro', rol: Rol.ENTRENADOR });
    });
});
