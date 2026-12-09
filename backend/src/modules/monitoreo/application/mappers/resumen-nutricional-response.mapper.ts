import { ReferenciaNutricional, RegistroConsumo } from '../../domain/entities';
import {
    ConsumoDiarioResponse,
    EntradaConsumoResponse,
    ProgresoNutrienteResponse,
    ResumenNutricionalResponse
} from '../responses';

function crearProgreso(consumido: number, objetivo: number): ProgresoNutrienteResponse {
    const porcentaje = objetivo === 0 ? 100 : Math.round((consumido / objetivo) * 1000) / 10;
    return {
        consumido,
        objetivo,
        porcentaje,
        estado: consumido < objetivo ? 'POR_DEBAJO' : consumido === objetivo ? 'EN_RANGO' : 'EXCEDIDO'
    };
}

export class ResumenNutricionalResponseMapper {
    static toResponse(
        fecha: string,
        registros: RegistroConsumo[],
        referencia: ReferenciaNutricional | null,
        referenciaPendiente: ReferenciaNutricional | null
    ): ResumenNutricionalResponse {
        const entradas = registros.map((registro) => ResumenNutricionalResponseMapper.toEntrada(registro));
        const dia = ResumenNutricionalResponseMapper.toDia(fecha, registros, referencia);

        return {
            fecha,
            entradas,
            consumoDiario: dia.consumoDiario,
            referenciaVigente: dia.referenciaVigente,
            referenciaPendiente: referenciaPendiente ? ResumenNutricionalResponseMapper.aReferencia(referenciaPendiente) : null,
            progreso: dia.progreso
        };
    }

    static toDia(
        fecha: string,
        registros: RegistroConsumo[],
        referencia: ReferenciaNutricional | null
    ): Pick<ResumenNutricionalResponse, 'consumoDiario' | 'referenciaVigente' | 'progreso'> {
        const consumoDiario = registros.reduce<ConsumoDiarioResponse>((total, registro) => ({
            caloriasConsumidas: total.caloriasConsumidas + registro.getCaloriasConsumidas(),
            proteinasConsumidas: total.proteinasConsumidas + registro.getProteinasConsumidas(),
            carbohidratosConsumidos: total.carbohidratosConsumidos + registro.getCarbohidratosConsumidos(),
            grasasConsumidas: total.grasasConsumidas + registro.getGrasasConsumidas()
        }), {
            caloriasConsumidas: 0,
            proteinasConsumidas: 0,
            carbohidratosConsumidos: 0,
            grasasConsumidas: 0
        });

        if (!referencia) return { consumoDiario, referenciaVigente: null, progreso: null };
        return {
            consumoDiario,
            referenciaVigente: ResumenNutricionalResponseMapper.aReferencia(referencia),
            progreso: {
                calorias: crearProgreso(consumoDiario.caloriasConsumidas, referencia.getCaloriasDiarias()),
                proteinas: crearProgreso(consumoDiario.proteinasConsumidas, referencia.getProteinas()),
                carbohidratos: crearProgreso(consumoDiario.carbohidratosConsumidos, referencia.getCarbohidratos()),
                grasas: crearProgreso(consumoDiario.grasasConsumidas, referencia.getGrasas())
            }
        };
    }

    private static aReferencia(referencia: ReferenciaNutricional) {
        return {
            idReferenciaNutricional: referencia.getId()!,
            caloriasDiarias: referencia.getCaloriasDiarias(),
            proteinas: referencia.getProteinas(),
            carbohidratos: referencia.getCarbohidratos(),
            grasas: referencia.getGrasas(),
            fechaPesaje: referencia.getFechaPesaje().toISOString().slice(0, 10)
        };
    }

    private static toEntrada(registro: RegistroConsumo): EntradaConsumoResponse {
        return {
            idRegistroConsumo: registro.getId()!,
            fecha: registro.getFecha().toISOString().slice(0, 10),
            caloriasConsumidas: registro.getCaloriasConsumidas(),
            proteinasConsumidas: registro.getProteinasConsumidas(),
            carbohidratosConsumidos: registro.getCarbohidratosConsumidos(),
            grasasConsumidas: registro.getGrasasConsumidas()
        };
    }
}