import { BadRequestException, Inject, Injectable } from "@nestjs/common";

import { type IUnitOfWork, UNIT_OF_WORK_TOKEN } from "../../../../shared/application/unit-of-work";

import { MEDICIONES_REPOSITORY_TOKEN, type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";

import { Boxeador } from "../../domain/entities";
import { Sexo } from "../../domain/enums";
import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../domain/ports";

import { ActualizarPerfilDto } from "../dtos";
import { EmailEnUsoException, UsuarioNoEncontradoException } from "../exceptions";
import { UsuariosResponseMapper } from "../mappers";
import { PerfilUsuarioResponse } from "../responses";

@Injectable()
export class ActualizarPerfilUseCase {
    constructor(
        @Inject(UNIT_OF_WORK_TOKEN)
        private readonly uow: IUnitOfWork,
        @Inject(USUARIOS_REPOSITORY_TOKEN)
        private readonly usuarios: IUsuariosRepository,
        @Inject(MEDICIONES_REPOSITORY_TOKEN)
        private readonly mediciones: IMedicionesRepository
    ) {}

    async execute(idUsuario: number, dto: ActualizarPerfilDto): Promise<PerfilUsuarioResponse> {
        if (dto.nombre === undefined && dto.email === undefined && dto.sexo === undefined) {
            throw new BadRequestException('Debe enviar al menos un campo');
        }

        // Guardar un boxeador escribe en dos tablas (usuarios y boxeadores): se confirman juntas o ninguna.
        return this.uow.runInTransaction(async () => {
            const usuario = await this.usuarios.findById(idUsuario);
            if (!usuario) {
                throw new UsuarioNoEncontradoException();
            }

            if (dto.email !== undefined) {
                const cuentaExistente = await this.usuarios.findByEmail(dto.email);
                if (cuentaExistente && cuentaExistente.getId() !== idUsuario) {
                    throw new EmailEnUsoException();
                }
            }

            usuario.actualizarDatos({ nombre: dto.nombre, email: dto.email });
            if (dto.sexo !== undefined && usuario instanceof Boxeador) {
                usuario.actualizarSexo(Sexo[dto.sexo]);
            }

            const guardado = await this.usuarios.save(usuario);
            const historial = guardado instanceof Boxeador
                ? await this.mediciones.findByBoxeador(idUsuario)
                : [];
            return UsuariosResponseMapper.toPerfilUsuarioResponse(guardado, historial);
        });
    }
}
