import { type IUnitOfWork } from "../../../../shared/application/unit-of-work";
import { Rol } from "../../../../shared/domain/enums";
import { AppErrorCode } from "../../../../shared/exceptions";

import { type IUsuariosRepository } from "../../../usuarios/domain/ports";
import { UsuariosFactory } from "../../../usuarios/domain/factories";
import { Boxeador, Entrenador, Usuario } from "../../../usuarios/domain/entities";
import { Sexo } from "../../../usuarios/domain/enums";

import { type IHasher } from "../ports";
import { RegistrarUsuarioDto } from "../dtos";
import { EmailYaRegistradoException } from "../../../usuarios/application/exceptions";

import { RegistrarUsuarioUseCase } from "./registrar-usuario.use-case";

const dtoBoxeador: RegistrarUsuarioDto = {
    nombre: 'Juan',
    email: 'juan@evobox.com',
    password: 'secreta123',
    rol: Rol.BOXEADOR,
    sexo: Sexo.FEMENINO
};

const dtoEntrenador: RegistrarUsuarioDto = {
    nombre: 'Pedro',
    email: 'pedro@evobox.com',
    password: 'secreta123',
    rol: Rol.ENTRENADOR
};

// Simula lo que hace el repositorio real: devuelve el usuario con el id asignado por la base.
const conId = (usuario: Usuario, id: number): Usuario => usuario instanceof Boxeador
    ? UsuariosFactory.reconstruirBoxeador({
        id,
        nombre: usuario.getNombre(),
        email: usuario.getEmail(),
        passwordHash: usuario.getPasswordHash(),
        entrenadorId: null,
        pesoInicial: null,
        alturaInicial: null,
        sexo: usuario.getSexo(),
        categoria: null
    })
    : UsuariosFactory.reconstruirEntrenador({
        id,
        nombre: usuario.getNombre(),
        email: usuario.getEmail(),
        passwordHash: usuario.getPasswordHash()
    });

describe('RegistrarUsuarioUseCase', () => {
    let save: jest.MockedFunction<IUsuariosRepository['save']>;
    let findByEmail: jest.MockedFunction<IUsuariosRepository['findByEmail']>;
    let hashearPassword: jest.MockedFunction<IHasher['hashearPassword']>;
    let enTransaccion: boolean;
    let guardadoEnTransaccion: boolean | undefined;
    let useCase: RegistrarUsuarioUseCase;

    beforeEach(() => {
        enTransaccion = false;
        guardadoEnTransaccion = undefined;
        save = jest.fn(async (usuario) => {
            guardadoEnTransaccion = enTransaccion;
            return conId(usuario, 10);
        });
        findByEmail = jest.fn().mockResolvedValue(null);
        hashearPassword = jest.fn(async (password) => `hash(${password})`);

        const repo: IUsuariosRepository = {
            save,
            findByEmail,
            findById: jest.fn(),
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene: jest.fn()
        };
        const hasher: IHasher = {
            hashearPassword,
            compararPassword: jest.fn()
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
        useCase = new RegistrarUsuarioUseCase(uow, repo, hasher);
    });

    it('lanza 409 si el email ya está registrado, sin hashear ni guardar', async () => {
        findByEmail.mockResolvedValue(UsuariosFactory.reconstruirEntrenador({
            id: 1,
            nombre: 'Otro',
            email: 'juan@evobox.com',
            passwordHash: 'hash'
        }));

        const ejecucion = useCase.execute(dtoBoxeador);

        await expect(ejecucion).rejects.toThrow(EmailYaRegistradoException);
        await expect(ejecucion).rejects.toMatchObject({ code: AppErrorCode.CONFLICT });
        expect(findByEmail).toHaveBeenCalledWith('juan@evobox.com');
        expect(hashearPassword).not.toHaveBeenCalled();
        expect(save).not.toHaveBeenCalled();
    });

    it('hashea la password y guarda el hash, nunca el texto plano', async () => {
        await useCase.execute(dtoBoxeador);

        expect(hashearPassword).toHaveBeenCalledWith('secreta123');
        const guardado = save.mock.calls[0][0];
        expect(guardado.getPasswordHash()).toBe('hash(secreta123)');
        expect(guardado.getPasswordHash()).not.toBe('secreta123');
    });

    it('con rol BOXEADOR crea un Boxeador nuevo con el sexo del DTO', async () => {
        await useCase.execute(dtoBoxeador);

        expect(save).toHaveBeenCalledTimes(1);
        const guardado = save.mock.calls[0][0];
        expect(guardado).toBeInstanceOf(Boxeador);
        expect(guardado.getId()).toBeNull();
        expect(guardado.getNombre()).toBe('Juan');
        expect(guardado.getEmail()).toBe('juan@evobox.com');
        expect(guardado.getRol()).toBe(Rol.BOXEADOR);
        expect((guardado as Boxeador).getSexo()).toBe(Sexo.FEMENINO);
        expect((guardado as Boxeador).getEntrenadorId()).toBeNull();
    });

    it('con rol ENTRENADOR crea un Entrenador nuevo', async () => {
        await useCase.execute(dtoEntrenador);

        const guardado = save.mock.calls[0][0];
        expect(guardado).toBeInstanceOf(Entrenador);
        expect(guardado).not.toBeInstanceOf(Boxeador);
        expect(guardado.getId()).toBeNull();
        expect(guardado.getRol()).toBe(Rol.ENTRENADOR);
        expect(guardado.getEmail()).toBe('pedro@evobox.com');
    });

    it('guarda dentro de la transacción', async () => {
        await useCase.execute(dtoBoxeador);

        expect(guardadoEnTransaccion).toBe(true);
    });

    it('devuelve el usuario guardado con su id, sin datos sensibles', async () => {
        const respuesta = await useCase.execute(dtoBoxeador);

        expect(respuesta).toEqual({
            idUsuario: 10,
            nombre: 'Juan',
            email: 'juan@evobox.com',
            rol: Rol.BOXEADOR
        });
    });

    it('devuelve el rol ENTRENADOR en el response del entrenador', async () => {
        await expect(useCase.execute(dtoEntrenador)).resolves.toEqual({
            idUsuario: 10,
            nombre: 'Pedro',
            email: 'pedro@evobox.com',
            rol: Rol.ENTRENADOR
        });
    });
});
