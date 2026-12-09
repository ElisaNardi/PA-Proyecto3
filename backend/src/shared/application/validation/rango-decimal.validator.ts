import { applyDecorators } from '@nestjs/common';
import { IsNumber, Max, Min } from 'class-validator';

/** Máximo de una columna int4 de Postgres (también el máximo de un id). */
export const ENTERO_MAXIMO = 2147483647;

interface RangoDecimalOptions {
    nombre: string;
    unidad?: string;
    decimales?: number;
}

/**
 * Número finito con hasta N decimales (2 por defecto) dentro de [min, max], con mensajes en español.
 * Con `decimales: 0` valida enteros.
 */
export function RangoDecimal(min: number, max: number, { nombre, unidad = '', decimales = 2 }: RangoDecimalOptions): PropertyDecorator {
    const sufijo = unidad ? ` ${unidad}` : '';
    return applyDecorators(
        IsNumber({ maxDecimalPlaces: decimales }, {
            message: decimales === 0 ? `${nombre} debe ser un número entero` : `${nombre} debe ser un número con hasta ${decimales} decimales`
        }),
        Min(min, { message: `${nombre} debe ser como mínimo ${min}${sufijo}` }),
        Max(max, { message: `${nombre} debe ser como máximo ${max}${sufijo}` })
    );
}
