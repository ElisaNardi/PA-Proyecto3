import { BadRequestException } from "@nestjs/common";

import { type IUnitOfWork } from "../../../../shared/application/unit-of-work";
import { CategoriaPeso, Rol } from "../../../../shared/domain/enums";

import { MedicionesFactory } from "../../../monitoreo/domain/factories/mediciones.factory";
import { type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";

import { Boxeador } from "../../domain/entities";
import { Sexo } from "../../domain/enums";
import { NombreVacioException } from "../../domain/exceptions";
import { UsuariosFactory } from "../../domain/factories";
import { type IUsuariosRepository } from "../../domain/ports";

import { EmailEnUsoException, UsuarioNoEncontradoException } from "../exceptions";

import { ActualizarPerfilUseCase } from "./actualizar-perfil.use-case";

const crearBoxeador = (id = 7, email = 'juan@evobox.com') => UsuariosFactory.reconstruirBoxeador({
    id, nombre: 'Juan', email, passwordHash: 'hash', entrenadorId: 3,
    pesoInicial: null, alturaInicial: null, sexo: Sexo.MASCULINO, categoria: null
});
const crearEntrenador = () => UsuariosFactory.reconstruirEntrenador({
    id: 3, nombre: 'Pedro', email: 'pedro@evobox.com', passwordHash: 'hash'
});

describe('ActualizarPerfilUseCase', () => {
    let save: jest.MockedFunction<IUsuariosRepository['save']>;
    let findById: jest.MockedFunction<IUsuariosRepository['findById']>;
    let findByEmail: jest.MockedFunction<IUsuariosRepository['findByEmail']>;
    let findByBoxeador: jest.MockedFunction<IMedicionesRepository['findByBoxeador']>;
    let runInTransaction: jest.Mock;
    let useCase: ActualizarPerfilUseCase;

    beforeEach(() => {
        save = jest.fn(async (usuario) => usuario);
        findById = jest.fn().mockResolvedValue(crearBoxeador());
        findByEmail = jest.fn().mockResolvedValue(null);
        findByBoxeador = jest.fn().mockResolvedValue([]);
        runInTransaction = jest.fn((work: () => Promise<unknown>) => work());
        useCase = new ActualizarPerfilUseCase(
            { runInTransaction } as unknown as IUnitOfWork,
            { save, findById, findByEmail, findBoxeadoresByEntrenador: jest.fn(), vincularEntrenadorSiNoTiene: jest.fn() },
            { findByBoxeador, save: jest.fn(), findUltimaPorBoxeadores: jest.fn() }
        );
    });

    it('actualiza nombre, email y sexo dentro de una transacción y devuelve el perfil', async () => {
        findByBoxeador.mockResolvedValue([
            MedicionesFactory.create({ boxeadorId: 7, fecha: new Date('2025-01-01'), peso: 80, altura: 178 }),
            MedicionesFactory.create({ boxeadorId: 7, fecha: new Date('2025-02-01'), peso: 70, altura: 178 })
        ]);

        await expect(useCase.execute(7, { nombre: '  Juan Cruz ', email: 'NUEVO@evobox.com', sexo: 'FEMENINO' })).resolves.toEqual({
            idUsuario: 7, nombre: 'Juan Cruz', email: 'nuevo@evobox.com', rol: Rol.BOXEADOR, sexo: Sexo.FEMENINO,
            categoria: CategoriaPeso.MEDIANO, pesoInicial: 80, pesoActual: 70, envergadura: null, alturaInicial: 178, entrenadorId: 3
        });
        expect(runInTransaction).toHaveBeenCalledTimes(1);
        expect(save).toHaveBeenCalledTimes(1);
    });

    it('ignora el sexo para un entrenador y no consulta mediciones', async () => {
        findById.mockResolvedValue(crearEntrenador());

        await expect(useCase.execute(3, { nombre: 'Profe', sexo: 'FEMENINO' })).resolves.toMatchObject({
            nombre: 'Profe', rol: Rol.ENTRENADOR, sexo: null
        });
        expect(save.mock.calls[0]?.[0]).not.toBeInstanceOf(Boxeador);
        expect(findByBoxeador).not.toHaveBeenCalled();
    });

    it('permite reenviar el propio email', async () => {
        findByEmail.mockResolvedValue(crearBoxeador());

        await expect(useCase.execute(7, { email: 'juan@evobox.com' })).resolves.toMatchObject({ email: 'juan@evobox.com' });
    });

    it('lanza 409 si el email es de otra cuenta, sin guardar', async () => {
        findByEmail.mockResolvedValue(crearBoxeador(8, 'otro@evobox.com'));

        await expect(useCase.execute(7, { email: 'otro@evobox.com' })).rejects.toThrow(EmailEnUsoException);
        expect(save).not.toHaveBeenCalled();
    });

    it('lanza 400 si no se envía ningún campo', async () => {
        await expect(useCase.execute(7, {})).rejects.toThrow(BadRequestException);
        expect(findById).not.toHaveBeenCalled();
    });

    it('rechaza un nombre compuesto solo por espacios, sin guardar', async () => {
        await expect(useCase.execute(7, { nombre: '   ' })).rejects.toThrow(NombreVacioException);
        expect(save).not.toHaveBeenCalled();
    });

    it('lanza 404 si el usuario no existe', async () => {
        findById.mockResolvedValue(null);

        await expect(useCase.execute(99, { nombre: 'Hola' })).rejects.toThrow(UsuarioNoEncontradoException);
    });
});
