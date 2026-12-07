import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";

import { Rol } from "../../../../shared/domain/enums";

import { VincularBoxeadorDto } from "../dtos";
import { VincularBoxeadorResponse, BoxeadorVinculadoResponse, PerfilBoxeadorResponse, PerfilUsuarioResponse } from "../responses";
import { VincularBoxeadorAEntrenadorUseCase, ObtenerBoxeadoresDeEntrenadorUseCase, ObtenerPerfilBoxeadorUseCase, ObtenerPerfilUsuarioUseCase } from "../use-cases";
import { ActualizarPerfilDto } from "../dtos/actualizar-perfil.dto";
import { Boxeador } from "../../domain/entities";
import { Sexo } from "../../domain/enums";
import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../domain/ports";

@Injectable()
export class UsuariosFacade {
    constructor(
        private readonly vincularBoxeador: VincularBoxeadorAEntrenadorUseCase,
        private readonly obtenerBoxeadoresDeEntrenador: ObtenerBoxeadoresDeEntrenadorUseCase,
        private readonly obtenerPerfilBoxeador: ObtenerPerfilBoxeadorUseCase,
        private readonly obtenerPerfilUsuarioUseCase: ObtenerPerfilUsuarioUseCase,
        @Inject(USUARIOS_REPOSITORY_TOKEN)
        private readonly usuariosRepository: IUsuariosRepository
    ) {}

    async vincular(idEntrenadorRuta: number, idEntrenadorAutenticado: number, dto: VincularBoxeadorDto): Promise<VincularBoxeadorResponse> {
        return this.vincularBoxeador.execute(idEntrenadorRuta, idEntrenadorAutenticado, dto);
    }

    async obtenerBoxeadores(idEntrenadorRuta: number, idEntrenadorAutenticado: number): Promise<BoxeadorVinculadoResponse[]> {
        return this.obtenerBoxeadoresDeEntrenador.execute(idEntrenadorRuta, idEntrenadorAutenticado);
    }
    
    async obtenerPerfilDeBoxeador(idBoxeadorRuta: number, idUsuarioAutenticado: number, rolAutenticado: Rol): Promise<PerfilBoxeadorResponse> {
        return this.obtenerPerfilBoxeador.execute(idBoxeadorRuta, idUsuarioAutenticado, rolAutenticado);
    }

    async obtenerPerfilUsuario(idUsuarioAutenticado: number): Promise<PerfilUsuarioResponse> {
        return this.obtenerPerfilUsuarioUseCase.execute(idUsuarioAutenticado);
    }
    
    async actualizarPerfil(idUsuario: string, dto: ActualizarPerfilDto) {
        if (dto.nombre === undefined && dto.email === undefined && dto.sexo === undefined) {
            throw new BadRequestException('Debe enviar al menos un campo');
        }
        const usuario = await this.usuariosRepository.findById(Number(idUsuario));
        if (!usuario) throw new NotFoundException('Usuario no encontrado');
        if (dto.email !== undefined) {
            const email = dto.email.trim().toLowerCase();
            const cuentaExistente = await this.usuariosRepository.findByEmail(email);
            if (cuentaExistente && cuentaExistente.getId() !== Number(idUsuario)) {
                throw new ConflictException('El email ya está en uso');
            }
        }
        usuario.actualizarDatos({ nombre: dto.nombre, email: dto.email });
        if (dto.sexo !== undefined && usuario instanceof Boxeador) {
            usuario.actualizarSexo(dto.sexo === 'MASCULINO' ? Sexo.MASCULINO : Sexo.FEMENINO);
        }
        await this.usuariosRepository.save(usuario);
        return this.obtenerPerfilUsuario(Number(idUsuario));
    }
}

