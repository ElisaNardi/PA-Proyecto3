import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

import { JwtPayload } from "../../../../shared/infrastructure/security/interfaces";

import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../../usuarios/domain/ports";

import { type IHasher, HASHER_TOKEN } from "../ports";
import { AutenticarUsuarioDto } from "../dtos";
import { AutenticarUsuarioResponse } from "../responses";
import { UsuarioAuthResponseMapper } from "../mappers";

// Hash bcrypt (cost 10) de una contraseña inexistente. Se compara cuando el email no existe
// para que el tiempo de respuesta no revele qué emails están registrados.
export const HASH_FICTICIO = '$2b$10$BC4U8fvyRbd00/DT2/LdKOdY3QAxcMxhFSQKqLppZM.o0UjvpfG8e';

@Injectable()
export class AutenticarUsuarioUseCase {
    constructor(
        @Inject(USUARIOS_REPOSITORY_TOKEN)
        private readonly repo: IUsuariosRepository,
        @Inject(HASHER_TOKEN)
        private readonly hasher: IHasher,
        private readonly jwtService: JwtService
    ) {}

    async execute(dto: AutenticarUsuarioDto): Promise<AutenticarUsuarioResponse> {
        const usuario = await this.repo.findByEmail(dto.email);
        if (!usuario) {
            await this.hasher.compararPassword(dto.password, HASH_FICTICIO);
            throw new UnauthorizedException();
        }

        const passwordValida = await this.hasher.compararPassword(dto.password, usuario.getPasswordHash());
        if (!passwordValida) {
            throw new UnauthorizedException();
        }

        const payload: JwtPayload = {
            sub: usuario.getId()!,
            rol: usuario.getRol()
        }
        const accessToken = this.jwtService.sign(payload);

        return UsuarioAuthResponseMapper.toAutenticarUsuarioResponse(usuario, accessToken);
    }
}
