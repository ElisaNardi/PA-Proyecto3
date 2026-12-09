import { applyDecorators } from '@nestjs/common';
import { IsNumber, Max, Min } from 'class-validator';

interface RangoDecimalOptions {
    nombre: string;
    unidad?: string;
    decimales?: number;
}

/** Número finito con hasta N decimales (2 por defecto) dentro de [min, max], con mensajes en español. */
export function RangoDecimal(min: number, max: number, { nombre, unidad = '', decimales = 2 }: RangoDecimalOptions): PropertyDecorator {
    const sufijo = unidad ? ` ${unidad}` : '';
    return applyDecorators(
        IsNumber({ maxDecimalPlaces: decimales }, { message: `${nombre} debe ser un número con hasta ${decimales} decimales` }),
        Min(min, { message: `${nombre} debe ser como mínimo ${min}${sufijo}` }),
        Max(max, { message: `${nombre} debe ser como máximo ${max}${sufijo}` })
    );
}
