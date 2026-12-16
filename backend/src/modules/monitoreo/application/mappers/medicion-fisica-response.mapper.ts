import { MedicionFisica } from '../../domain/entities/medicion-fisica.entity';
import { MedicionFisicaResponse } from '../responses';

export class MedicionFisicaResponseMapper {
    static toResponse(medicion: MedicionFisica): MedicionFisicaResponse {
        return {
            id: medicion.getId()!,
            boxeadorId: medicion.getBoxeadorId(),
            fecha: medicion.getFecha(),
            peso: medicion.getPeso(),
            altura: medicion.getAltura(),
            porcentajeGrasa: medicion.getPorcentajeGrasa(),
            envergadura: medicion.getEnvergadura(),
            perimetros: {
                brazo: medicion.getPerimetroBrazo(),
                pecho: medicion.getPerimetroPecho(),
                cintura: medicion.getPerimetroCintura(),
                cadera: medicion.getPerimetroCadera(),
                muslo: medicion.getPerimetroMuslo(),
                pantorrilla: medicion.getPerimetroPantorrilla()
            },
            categoriaPeso: medicion.categoriaPeso
        };
    }
}
