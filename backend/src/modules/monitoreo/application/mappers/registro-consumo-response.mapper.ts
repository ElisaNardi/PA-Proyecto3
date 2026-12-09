import { RegistroConsumo } from '../../domain/entities';
import { RegistroConsumoResponse } from '../responses';

export class RegistroConsumoResponseMapper {
    static toResponse(registro: RegistroConsumo): RegistroConsumoResponse {
        return {
            idRegistroConsumo: registro.getId()!,
            fecha: registro.getFecha().toISOString().slice(0, 10),
            caloriasConsumidas: registro.getCaloriasConsumidas()
        };
    }
}