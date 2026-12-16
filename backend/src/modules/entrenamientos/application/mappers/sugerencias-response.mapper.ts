import { Sugerencia } from '../../domain/entities';
import type { SugerenciaConBoxeador } from '../../domain/ports';
import type { SugerenciaEnviadaResponse, SugerenciaResponse, SugerenciaResueltaResponse } from '../responses/sugerencia.response';

export class SugerenciasResponseMapper {
    static toEnviada(sugerencia: Sugerencia): SugerenciaEnviadaResponse {
        return {
            idSugerencia: sugerencia.getId()!,
            texto: sugerencia.getTexto(),
            estado: sugerencia.getEstado()
        };
    }

    static toResponse({ sugerencia, nombreBoxeador }: SugerenciaConBoxeador): SugerenciaResponse {
        return {
            idSugerencia: sugerencia.getId()!,
            boxeadorId: sugerencia.getBoxeadorId(),
            nombreBoxeador,
            texto: sugerencia.getTexto(),
            estado: sugerencia.getEstado(),
            fechaEnvio: sugerencia.getFechaEnvio(),
            fechaResolucion: sugerencia.getFechaResolucion()
        };
    }

    static toResuelta(sugerencia: Sugerencia): SugerenciaResueltaResponse {
        return {
            idSugerencia: sugerencia.getId()!,
            estado: sugerencia.getEstado()
        };
    }
}
