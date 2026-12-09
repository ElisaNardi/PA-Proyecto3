import { ReferenciaNutricional } from '../../domain/entities';
import { ReferenciaNutricionalResponse } from '../responses';

export class ReferenciaNutricionalResponseMapper {
    static toResponse(referencia: ReferenciaNutricional): ReferenciaNutricionalResponse {
        return {
            idReferenciaNutricional: referencia.getId()!,
            caloriasDiarias: referencia.getCaloriasDiarias(),
            caloriasSemanales: referencia.getCaloriasDiarias() * 7,
            proteinas: referencia.getProteinas(),
            carbohidratos: referencia.getCarbohidratos(),
            grasas: referencia.getGrasas(),
            fechaPesaje: referencia.getFechaPesaje().toISOString().slice(0, 10),
            aprobada: referencia.estaAprobada()
        };
    }
}