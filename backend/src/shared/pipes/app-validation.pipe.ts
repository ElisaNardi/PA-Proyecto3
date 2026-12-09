import { Injectable, ValidationPipe, type ArgumentMetadata } from '@nestjs/common';

/**
 * ValidationPipe global de la app (whitelist + forbidNonWhitelisted + transform).
 *
 * Nest, con `transform: true`, convierte los params y queries *primitivos* según el tipo TypeScript
 * (`@Param('id') id: number` → `+value`). Esa conversión corre ANTES de los pipes del parámetro y vuelve
 * indistinguibles "1e3", "0x10", "+3" o " 3" de un número válido (todos quedan como número).
 * Acá se desactiva solo esa conversión: el valor llega crudo (string) al pipe propio del parámetro
 * (ParseIdPipe), que decide qué es válido. Los DTOs de body/query siguen transformándose normalmente
 * (los numéricos usan @Type(() => Number)).
 */
@Injectable()
export class AppValidationPipe extends ValidationPipe {
    constructor() {
        super({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true
        });
    }

    protected override transformPrimitive(value: unknown, _metadata: ArgumentMetadata): unknown {
        return value;
    }
}
