import { Equals, IsOptional } from 'class-validator';

import { RangoDecimal } from '../../../../shared/application/validation';
import { RANGOS_EJERCICIO } from '../../domain/constants';

const { pesoRealizado, repeticionesRealizadas, segundosRealizados } = RANGOS_EJERCICIO;

// Datos reales registrados por el boxeador.
export class RegistrarCumplimientoDto {

    // Esta operación confirma el cumplimiento.
    // Solo acepta true; no elimina un cumplimiento anterior.
    @Equals(true)
    completado!: boolean;

    // Peso realmente utilizado: admite cero.
    @IsOptional()
    @RangoDecimal(pesoRealizado.min, pesoRealizado.max, { nombre: 'El peso realizado', unidad: 'kg' })
    pesoRealizado?: number | null;

    // Repeticiones efectivamente realizadas.
    @IsOptional()
    @RangoDecimal(repeticionesRealizadas.min, repeticionesRealizadas.max, { nombre: 'La cantidad de repeticiones realizadas', decimales: 0 })
    repeticionesRealizadas?: number | null;

    // Segundos efectivamente realizados.
    @IsOptional()
    @RangoDecimal(segundosRealizados.min, segundosRealizados.max, { nombre: 'La cantidad de segundos realizados', unidad: 'segundos', decimales: 0 })
    segundosRealizados?: number | null;
}

// DTO para marcar una rutina completa como realizada.
export class CompletarRutinaDto {
    @Equals(true)
    completado!: boolean;
}
