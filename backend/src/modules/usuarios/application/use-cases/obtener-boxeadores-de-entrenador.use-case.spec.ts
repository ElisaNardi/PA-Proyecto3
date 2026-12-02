import { ForbiddenException } from "@nestjs/common";

import { CategoriaPeso } from "../../../../shared/domain/enums";

import { type IUsuariosRepository } from "../../domain/ports";
import { UsuariosFactory } from "../../domain/factories";
import { Boxeador } from "../../domain/entities";
import { Sexo } from "../../domain/enums";

import { ObtenerBoxeadoresDeEntrenadorUseCase } from "./obtener-boxeadores-de-entrenador.use-case";

const crearBoxeador = (id: number, nombre: string, categoria: CategoriaPeso | null): Boxeador => UsuariosFactory.reconstruirBoxeador({
    id,
    nombre,
    email: `${nombre.toLowerCase()}@evobox.com`,
    passwordHash: 'hash',
    entrenadorId: 3,
    pesoInicial: null,
    alturaInicial: null,
    sexo: Sexo.MASCULINO,
    categoria
});

describe('ObtenerBoxeadoresDeEntrenadorUseCase', () => {
    let findBoxeadoresByEntrenador: jest.MockedFunction<IUsuariosRepository['findBoxeadoresByEntrenador']>;
    let useCase: ObtenerBoxeadoresDeEntrenadorUseCase;

    beforeEach(() => {
        findBoxeadoresByEntrenador = jest.fn().mockResolvedValue([]);
        const repo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail: jest.fn(),
            findById: jest.fn(),
            findBoxeadoresByEntrenador
        };
        useCase = new ObtenerBoxeadoresDeEntrenadorUseCase(repo);
    });

    it('lanza 403 si el entrenador de la ruta no es el autenticado, sin consultar', async () => {
        await expect(useCase.execute(3, 9)).rejects.toThrow(ForbiddenException);
        expect(findBoxeadoresByEntrenador).not.toHaveBeenCalled();
    });

    it('devuelve los boxeadores vinculados mapeados', async () => {
        findBoxeadoresByEntrenador.mockResolvedValue([
            crearBoxeador(7, 'Juan', CategoriaPeso.WELTER),
            crearBoxeador(8, 'Ana', null)
        ]);

        const respuesta = await useCase.execute(3, 3);

        expect(findBoxeadoresByEntrenador).toHaveBeenCalledWith(3);
        expect(respuesta).toEqual([
            { idBoxeador: 7, nombre: 'Juan', categoria: CategoriaPeso.WELTER },
            { idBoxeador: 8, nombre: 'Ana', categoria: null }
        ]);
    });

    it('devuelve una lista vacía si no tiene boxeadores vinculados', async () => {
        await expect(useCase.execute(3, 3)).resolves.toEqual([]);
    });
});
