import { Injectable } from "@nestjs/common";
import { IsNull, QueryFailedError } from "typeorm";

import { GestorEntityManager } from "../../../../../shared/infrastructure/unit-of-work";
import { Rol } from "../../../../../shared/domain/enums";

import { Usuario, Boxeador } from "../../../domain/entities";
import { Email } from "../../../domain/value-objects";
import { IUsuariosRepository } from "../../../domain/ports";

import { EmailYaRegistradoException } from "../../../application/exceptions";

import { UsuarioOrmEntity, BoxeadorOrmEntity } from "../entities";
import { UsuarioOrmMapper } from "../mappers";

const POSTGRES_UNIQUE_VIOLATION = '23505';

@Injectable()
export class UsuariosRepository implements IUsuariosRepository {
    constructor(
        private readonly gestor: GestorEntityManager
    ) {}

    async save(usuario: Usuario): Promise<Usuario> {
        const usuarioOrm = UsuarioOrmMapper.toOrmUsuario(usuario);
        const usuarioGuardado = await this.guardarUsuario(usuarioOrm);

        if (usuario instanceof Boxeador) {
            const boxeadorOrm = UsuarioOrmMapper.toOrmBoxeador(usuario, usuarioGuardado.id);
            const boxeadorGuardado = await this.gestor.actual.save(boxeadorOrm);
            return UsuarioOrmMapper.toDomainBoxeador(usuarioGuardado, boxeadorGuardado);
        }

        const entrenadorOrm = UsuarioOrmMapper.toOrmEntrenador(usuarioGuardado.id);
        await this.gestor.actual.save(entrenadorOrm);
        return UsuarioOrmMapper.toDomainEntrenador(usuarioGuardado);
    }

    async vincularEntrenadorSiNoTiene(boxeadorId: number, entrenadorId: number): Promise<boolean> {
        const resultado = await this.gestor.actual.update(BoxeadorOrmEntity,
            { id: boxeadorId, entrenadorId: IsNull() },
            { entrenadorId }
        );
        return resultado.affected === 1;
    }

    async findById(id: number): Promise<Usuario | null> {
        const usuarioOrm = await this.gestor.actual.createQueryBuilder(UsuarioOrmEntity, 'usuarios')
                                                   .where('usuarios.id = :id', { id })
                                                   .getOne();
        if (!usuarioOrm) return null;
        return this.reconstruirDesdeOrm(usuarioOrm);
    }

    async findByEmail(email: string): Promise<Usuario | null> {
        const usuarioOrm = await this.gestor.actual.createQueryBuilder(UsuarioOrmEntity, 'usuarios')
                                                   .where('usuarios.email = :email', { email: Email.normalizar(email) })
                                                   .getOne();
        if (!usuarioOrm) return null;
        return this.reconstruirDesdeOrm(usuarioOrm);
    }

    async findBoxeadoresByEntrenador(entrenadorId: number): Promise<Boxeador[]> {
        const boxeadoresOrm = await this.gestor.actual.createQueryBuilder(BoxeadorOrmEntity, 'boxeadores')
                                                      .innerJoinAndSelect('boxeadores.usuario', 'usuarios')
                                                      .where('boxeadores.entrenadorId = :entrenadorId', { entrenadorId })
                                                      .orderBy('usuarios.nombre', 'ASC')
                                                      .getMany();
        return boxeadoresOrm.map((boxeadorOrm) => UsuarioOrmMapper.toDomainBoxeador(boxeadorOrm.usuario, boxeadorOrm));
    }

    private async guardarUsuario(usuarioOrm: UsuarioOrmEntity): Promise<UsuarioOrmEntity> {
        try {
            return await this.gestor.actual.save(usuarioOrm);
        } catch (error) {
            // Dos registros simultáneos con el mismo email pasan el chequeo previo y chocan con el UNIQUE.
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === POSTGRES_UNIQUE_VIOLATION) {
                throw new EmailYaRegistradoException();
            }
            throw error;
        }
    }

    private async reconstruirDesdeOrm(usuarioOrm: UsuarioOrmEntity): Promise<Usuario> {
        if (usuarioOrm.rol === Rol.BOXEADOR) {
            const boxeadorOrm = await this.gestor.actual.createQueryBuilder(BoxeadorOrmEntity, 'boxeadores')
                                                        .where('boxeadores.id = :id', { id: usuarioOrm.id })
                                                        .getOne();
            return UsuarioOrmMapper.toDomainBoxeador(usuarioOrm, boxeadorOrm!);
        }
        return UsuarioOrmMapper.toDomainEntrenador(usuarioOrm);
    }
}
