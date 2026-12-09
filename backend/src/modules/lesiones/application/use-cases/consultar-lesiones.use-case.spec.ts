import { ForbiddenException } from "@nestjs/common";

import { Rol } from "../../../../shared/domain/enums";

import { type IUsuariosRepository } from "../../../usuarios/domain/ports";
import { UsuariosFactory } from "../../../usuarios/domain/factories";
import { Sexo } from "../../../usuarios/domain/enums";
import { BoxeadorFinder } from "../../../usuarios/application/services";
import { BoxeadorNoEncontradoException } from "../../../usuarios/application/exceptions";

import { type ILesionesRepository } from "../../domain/ports";
import { LesionesFactory } from "../../domain/factories";
import { Lesion } from "../../domain/entities";
import { EstadoLesion, Gravedad } from "../../domain/enums";

import { AccesoLesionesValidator } from "../services";

import { ConsultarLesionesUseCase } from "./consultar-lesiones.use-case";

const ID_BOXEADOR = 7;
const ID_ENTRENADOR = 3;

const crearLesion = (id: number, zona: string, recuperada: boolean): Lesion => LesionesFactory.reconstruir({
    id,
    boxeadorId: ID_BOXEADOR,
    zona,
    descripcion: `Lesión en ${zona}`,
    gravedad: Gravedad.LEVE,
    fecha: new Date('2026-10-20'),
    cambiosEstado: [
        { id: id * 10, estadoAnterior: null, estadoActual: EstadoLesion.ACTIVA, fecha: new Date('2026-10-20T10:00:00Z') },
        ...(recuperada
            ? [{ id: id * 10 + 1, estadoAnterior: EstadoLesion.ACTIVA, estadoActual: EstadoLesion.RECUPERADA, fecha: new Date('2026-10-25T10:00:00Z') }]
            : [])
    ]
});

const activa = crearLesion(1, 'HOMBRO', false);
const recuperada = crearLesion(2, 'RODILLA', true);

const respuestaActiva = {
    idLesion: 1,
    zona: 'HOMBRO',
    descripcion: 'Lesión en HOMBRO',
    gravedad: Gravedad.LEVE,
    estado: EstadoLesion.ACTIVA,
    fecha: '2026-10-20'
};

const respuestaRecuperada = {
    idLesion: 2,
    zona: 'RODILLA',
    descripcion: 'Lesión en RODILLA',
    gravedad: Gravedad.LEVE,
    estado: EstadoLesion.RECUPERADA,
    fecha: '2026-10-20'
};

describe('ConsultarLesionesUseCase', () => {
    let findByBoxeadorId: jest.MockedFunction<ILesionesRepository['findByBoxeadorId']>;
    let findUsuarioById: jest.MockedFunction<IUsuariosRepository['findById']>;
    let useCase: ConsultarLesionesUseCase;

    beforeEach(() => {
        findByBoxeadorId = jest.fn().mockResolvedValue([activa, recuperada]);
        findUsuarioById = jest.fn().mockResolvedValue(UsuariosFactory.reconstruirBoxeador({
            id: ID_BOXEADOR,
            nombre: 'Juan',
            email: 'juan@evobox.com',
            passwordHash: 'hash',
            entrenadorId: ID_ENTRENADOR,
            pesoInicial: null,
            alturaInicial: null,
            sexo: Sexo.MASCULINO,
            categoria: null
        }));

        const lesionesRepo: ILesionesRepository = {
            save: jest.fn(),
            findById: jest.fn(),
            findByBoxeadorId
        };
        const usuariosRepo: IUsuariosRepository = {
            save: jest.fn(),
            findByEmail: jest.fn(),
            findById: findUsuarioById,
            findBoxeadoresByEntrenador: jest.fn(),
            vincularEntrenadorSiNoTiene: jest.fn()
        };
        useCase = new ConsultarLesionesUseCase(lesionesRepo, new AccesoLesionesValidator(new BoxeadorFinder(usuariosRepo)));
    });

    it('valida el acceso antes de consultar las lesiones', async () => {
        await useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR);

        expect(findUsuarioById).toHaveBeenCalledWith(ID_BOXEADOR);
        expect(findByBoxeadorId).toHaveBeenCalledWith(ID_BOXEADOR);
        expect(findUsuarioById.mock.invocationCallOrder[0]).toBeLessThan(findByBoxeadorId.mock.invocationCallOrder[0]);
    });

    it('sin filtro devuelve todas las lesiones mapeadas', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR)).resolves.toEqual([respuestaActiva, respuestaRecuperada]);
    });

    it('el entrenador vinculado también puede consultarlas', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_ENTRENADOR, Rol.ENTRENADOR)).resolves.toHaveLength(2);
    });

    it('con filtro ACTIVA devuelve solo las lesiones cuyo estado actual es ACTIVA', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR, EstadoLesion.ACTIVA)).resolves.toEqual([respuestaActiva]);
    });

    it('con filtro RECUPERADA devuelve solo las lesiones cuyo estado actual es RECUPERADA', async () => {
        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR, EstadoLesion.RECUPERADA)).resolves.toEqual([respuestaRecuperada]);
    });

    it('devuelve una lista vacía si el boxeador no tiene lesiones', async () => {
        findByBoxeadorId.mockResolvedValue([]);

        await expect(useCase.execute(ID_BOXEADOR, ID_BOXEADOR, Rol.BOXEADOR, EstadoLesion.ACTIVA)).resolves.toEqual([]);
    });

    it('propaga el 403 del validator sin consultar las lesiones', async () => {
        await expect(useCase.execute(ID_BOXEADOR, 4, Rol.ENTRENADOR)).rejects.toThrow(ForbiddenException);
        expect(findByBoxeadorId).not.toHaveBeenCalled();
    });

    it('propaga el 404 del validator sin consultar las lesiones', async () => {
        findUsuarioById.mockResolvedValue(null);

        await expect(useCase.execute(99, 99, Rol.BOXEADOR)).rejects.toThrow(BoxeadorNoEncontradoException);
        expect(findByBoxeadorId).not.toHaveBeenCalled();
    });
});
