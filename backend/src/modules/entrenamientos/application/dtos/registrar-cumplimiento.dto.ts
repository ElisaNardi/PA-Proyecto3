import {Equals,IsOptional,IsInt, IsNumber, Min, Max} from 'class-validator';

// Datos reales registrados por el boxeador.
export class RegistrarCumplimientoDto {

    // Esta operación confirma el cumplimiento.
    // Solo acepta true; no elimina un cumplimiento anterior.
    @Equals(true)
    completado!: boolean;

    // Peso realmente utilizado: admite cero.
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(999.99)
    pesoRealizado?: number | null;

    // Repeticiones efectivamente realizadas.
    @IsOptional()
    @IsInt()
    @Min(0)
    repeticionesRealizadas?: number | null;

    // Segundos efectivamente realizados.
    @IsOptional()
    @IsInt()
    @Min(0)
    segundosRealizados?: number | null;
}

// DTO para marcar una rutina completa como realizada.
export class CompletarRutinaDto {
    @Equals(true)
    completado!: boolean;
}