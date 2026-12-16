import { CategoriaPeso } from "../../../../shared/domain/enums";

import { MedicionFisica } from "../../../monitoreo/domain/entities";

import { Boxeador, Usuario } from "../../domain/entities";

import { VincularBoxeadorResponse, BoxeadorVinculadoResponse, PerfilBoxeadorResponse, PerfilUsuarioResponse } from "../responses";

export class UsuariosResponseMapper {
    static toVincularBoxeadorResponse(idEntrenador: number, idBoxeador: number): VincularBoxeadorResponse {
        return {
            idEntrenador,
            idBoxeador,
            vinculadoEl: new Date().toISOString().slice(0, 10)
        };
    }

    static toBoxeadorVinculadoResponse(boxeador: Boxeador, categoriaUltimaMedicion?: CategoriaPeso | null): BoxeadorVinculadoResponse {
        return {
            idBoxeador: boxeador.getId()!,
            nombre: boxeador.getNombre(),
            categoria: categoriaUltimaMedicion ?? boxeador.getCategoria()
        };
    }

    static toPerfilBoxeadorResponse(boxeador: Boxeador): PerfilBoxeadorResponse {
        return {
            idBoxeador: boxeador.getId()!,
            nombre: boxeador.getNombre(),
            email: boxeador.getEmail(),
            sexo: boxeador.getSexo(),
            categoria: boxeador.getCategoria(),
            pesoInicial: boxeador.getPesoInicial(),
            pesoActual: null,
            envergadura: null,
            alturaInicial: boxeador.getAlturaInicial(),
            entrenadorId: boxeador.getEntrenadorId()
        };
    }

    /** `historial` va ordenado por fecha, de la primera medición a la última. Para un entrenador es vacío. */
    static toPerfilUsuarioResponse(usuario: Usuario, historial: MedicionFisica[]): PerfilUsuarioResponse {
        const boxeador = usuario instanceof Boxeador ? usuario : null;
        const primera = historial[0];
        const ultima = historial[historial.length - 1];

        return {
            idUsuario: usuario.getId()!,
            nombre: usuario.getNombre(),
            email: usuario.getEmail(),
            rol: usuario.getRol(),
            sexo: boxeador?.getSexo() ?? null,
            categoria: ultima?.categoriaPeso ?? boxeador?.getCategoria() ?? null,
            pesoInicial: boxeador?.getPesoInicial() ?? primera?.getPeso() ?? null,
            pesoActual: ultima?.getPeso() ?? null,
            envergadura: ultima?.getEnvergadura() ?? null,
            alturaInicial: boxeador?.getAlturaInicial() ?? primera?.getAltura() ?? null,
            entrenadorId: boxeador?.getEntrenadorId() ?? null
        };
    }
}
