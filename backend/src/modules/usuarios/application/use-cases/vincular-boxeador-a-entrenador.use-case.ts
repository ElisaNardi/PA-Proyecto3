import { Inject, Injectable } from "@nestjs/common";

import { type IUsuariosRepository, USUARIOS_REPOSITORY_TOKEN } from "../../domain/ports";

import { VincularBoxeadorDto } from "../dtos";
import { VincularBoxeadorResponse } from "../responses";
import { UsuariosResponseMapper } from "../mappers";

import { BoxeadorYaVinculadoException } from "../exceptions";
import { AutorizacionValidator, BoxeadorFinder } from "../services";

@Injectable()
export class VincularBoxeadorAEntrenadorUseCase {
    constructor(
        @Inject(USUARIOS_REPOSITORY_TOKEN)
        private readonly repo: IUsuariosRepository,
        private readonly finder: BoxeadorFinder
    ) {}

    async execute(idEntrenadorRuta: number, idEntrenadorAutenticado: number, dto: VincularBoxeadorDto): Promise<VincularBoxeadorResponse> {
        AutorizacionValidator.validar(idEntrenadorRuta, idEntrenadorAutenticado);

        const boxeador = await this.finder.findByEmailOrFail(dto.email);
        const idBoxeador = boxeador.getId()!;

        // Operación condicional atómica: evita que dos entrenadores vinculen al mismo boxeador a la vez.
        const vinculado = await this.repo.vincularEntrenadorSiNoTiene(idBoxeador, idEntrenadorRuta);
        if (!vinculado) {
            throw new BoxeadorYaVinculadoException();
        }

        return UsuariosResponseMapper.toVincularBoxeadorResponse(idEntrenadorRuta, idBoxeador);
    }
}
