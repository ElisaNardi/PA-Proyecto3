import { ForbiddenException } from "@nestjs/common";

import { Rol } from "../../../../shared/domain/enums";

import { type IUsuariosRepository } from "../../../usuarios/domain/ports";
import { UsuariosFactory } from "../../../usuarios/domain/factories";
import { Boxeador } from "../../../usuarios/domain/entities";
import { Sexo } from "../../../usuarios/domain/enums";
import { BoxeadorFinder } from "../../../usuarios/application/services";
import { BoxeadorNoEncontradoException } from "../../../usuarios/application/exceptions";

import { AccesoLesionesValidator } from "./acceso-lesiones.validator";

const ID_BOXEADOR = 7;
const ID_ENTRENADOR = 3;

const crearBoxeador = (entrenadorId: number | null): Boxeador => UsuariosFactory.reconstruirBoxeador({
    id: ID_BOXEADOR,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    passwordHash: 'hash',
    entrenadorId,
    pesoInicial: null,
    alturaInicial: null,
    sexo: Sexo.MASCULINO,
    categoria: null
});

describe('AccesoLesionesValidator', () => {
    let findById: jest.MockedFunction<IUsuariosRepository['findById']>;
    let validator: AccesoLesionesValidator;

    beforeEach(() => {
        findById = jest.fn().mockResolvedValue(crearBoxeador(ID_ENTRENADOR));
        const repo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail: jest.fn(),
            findById,
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene: jest.fn()
        };
        validator = new AccesoLesionesValidator(new BoxeadorFinder(repo));
    });

    it('permite el acceso al boxeador dueño', async () => {
        await expect(validator.validar(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR)).resolves.toBeUndefined();
        expect(findById).toHaveBeenCalledWith(ID_BOXEADOR);
    });

    it('permite el acceso al entrenador vinculado', async () => {
        await expect(validator.validar(ID_BOXEADOR, ID_ENTRENADOR, Rol.ENTRENADOR)).resolves.toBeUndefined();
    });

    it('lanza 404 si el boxeador no existe', async () => {
        findById.mockResolvedValue(null);

        await expect(validator.validar(99, ID_BOXEADOR, Rol.BOXEADOR)).rejects.toThrow(BoxeadorNoEncontradoException);
    });

    it('lanza 403 a otro boxeador', async () => {
        await expect(validator.validar(ID_BOXEADOR, 8, Rol.BOXEADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 a un entrenador no vinculado', async () => {
        await expect(validator.validar(ID_BOXEADOR, 4, Rol.ENTRENADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 si el id coincide con el del boxeador pero el rol es ENTRENADOR', async () => {
        await expect(validator.validar(ID_BOXEADOR, ID_BOXEADOR, Rol.ENTRENADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 si el id coincide con el del entrenador pero el rol es BOXEADOR', async () => {
        await expect(validator.validar(ID_BOXEADOR, ID_ENTRENADOR, Rol.BOXEADOR)).rejects.toThrow(ForbiddenException);
    });

    it('lanza 403 a un entrenador si el boxeador no tiene entrenador', async () => {
        findById.mockResolvedValue(crearBoxeador(null));

        await expect(validator.validar(ID_BOXEADOR, ID_ENTRENADOR, Rol.ENTRENADOR)).rejects.toThrow(ForbiddenException);
    });
});
