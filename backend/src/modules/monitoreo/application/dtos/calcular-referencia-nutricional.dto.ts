import { FechaEstricta, RangoDecimal } from '../../../../shared/application/validation';

import { RANGOS_NUTRICION } from '../../domain/constants';

export class CalcularReferenciaNutricionalDto {
    @RangoDecimal(RANGOS_NUTRICION.idObjetivo.min, RANGOS_NUTRICION.idObjetivo.max, { nombre: 'El id del objetivo', decimales: 0 })
    objetivoId!: number;

    @FechaEstricta({ message: 'La fecha de pesaje debe tener formato YYYY-MM-DD (sin hora)' })
    fechaPesaje!: string;
}
