import { QueryFailedError } from "typeorm";

import { GestorEntityManager } from "../../../../../shared/infrastructure/unit-of-work";

import { UsuariosFactory } from "../../../domain/factories";
import { Sexo } from "../../../domain/enums";

import { EmailYaRegistradoException } from "../../../application/exceptions";

import { UsuariosRepository } from "./usuarios-repository.adapter";

const nuevoEntrenador = () => UsuariosFactory.crearEntrenador({ nombre: 'Pedro', email: 'pedro@evobox.com', passwordHash: 'hash' });
const errorPostgres = (code: string) => new QueryFailedError('INSERT', [], Object.assign(new Error('duplicate key'), { code }));

describe('UsuariosRepository', () => {
    let manager: { save: jest.Mock; update: jest.Mock; createQueryBuilder: jest.Mock };
    let repo: UsuariosRepository;

    beforeEach(() => {
        manager = { save: jest.fn(), update: jest.fn(), createQueryBuilder: jest.fn() };
        repo = new UsuariosRepository({ actual: manager } as unknown as GestorEntityManager);
    });

    describe('save', () => {
        it('traduce la violación UNIQUE (23505) a EmailYaRegistradoException', async () => {
            manager.save.mockRejectedValue(errorPostgres('23505'));

            const guardado = repo.save(nuevoEntrenador());

            await expect(guardado).rejects.toBeInstanceOf(EmailYaRegistradoException);
            await expect(guardado).rejects.toThrow('El email ya está registrado');
        });

        it('deja pasar otros errores de la base sin traducir', async () => {
            const error = errorPostgres('22001');
            manager.save.mockRejectedValue(error);

            await expect(repo.save(nuevoEntrenador())).rejects.toBe(error);
        });

        it('guarda un entrenador nuevo', async () => {
            manager.save.mockImplementation(async (orm: object) => ({ ...orm, id: 5 }));

            const guardado = await repo.save(nuevoEntrenador());

            expect(guardado.getId()).toBe(5);
            expect(manager.save).toHaveBeenCalledTimes(2);
        });

        it('persiste el email normalizado', async () => {
            manager.save.mockImplementation(async (orm: object) => ({ ...orm, id: 8 }));

            await repo.save(UsuariosFactory.crearBoxeador({ nombre: 'Ana', email: '  ANA@Evobox.COM ', passwordHash: 'h', sexo: Sexo.FEMENINO }));

            expect(manager.save.mock.calls[0][0]).toMatchObject({ email: 'ana@evobox.com' });
        });
    });

    describe('findByEmail', () => {
        it('busca con el email normalizado', async () => {
            const qb = { where: jest.fn().mockReturnThis(), getOne: jest.fn().mockResolvedValue(null) };
            manager.createQueryBuilder.mockReturnValue(qb);

            await expect(repo.findByEmail('  JUAN@Evobox.com ')).resolves.toBeNull();

            expect(qb.where).toHaveBeenCalledWith('usuarios.email = :email', { email: 'juan@evobox.com' });
        });
    });

    describe('vincularEntrenadorSiNoTiene', () => {
        it('devuelve true si el UPDATE condicional afectó una fila', async () => {
            manager.update.mockResolvedValue({ affected: 1 });

            await expect(repo.vincularEntrenadorSiNoTiene(7, 3)).resolves.toBe(true);
            expect(manager.update).toHaveBeenCalledWith(
                expect.anything(),
                expect.objectContaining({ id: 7, entrenadorId: expect.objectContaining({ _type: 'isNull' }) }),
                { entrenadorId: 3 }
            );
        });

        it('devuelve false si no afectó filas', async () => {
            manager.update.mockResolvedValue({ affected: 0 });

            await expect(repo.vincularEntrenadorSiNoTiene(7, 3)).resolves.toBe(false);
        });
    });
});
