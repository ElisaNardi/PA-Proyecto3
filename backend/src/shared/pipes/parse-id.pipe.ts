import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";

import { ENTERO_MAXIMO } from "../application/validation";

const ID_MAXIMO = ENTERO_MAXIMO;

/**
 * Id entero entre 1 y 2147483647. Acepta un string de solo dígitos ("42") o un number entero (42),
 * por si un pipe anterior ya lo convirtió. Rechaza "abc", "1.5", "1e3", "0x10", "+3", espacios, 0, negativos y > INT_MAX.
 * (Con strings es estricto; la app además evita que el ValidationPipe global convierta el param antes: AppValidationPipe.)
 */
@Injectable()
export class ParseIdPipe implements PipeTransform<string | number, number> {
    transform(value: string | number): number {
        const id = ParseIdPipe.aEntero(value);
        if (id === null) {
            throw new BadRequestException('El id debe ser un entero positivo');
        }
        if (id < 1 || id > ID_MAXIMO) {
            throw new BadRequestException(`El id debe estar entre 1 y ${ID_MAXIMO}`);
        }
        return id;
    }

    private static aEntero(value: unknown): number | null {
        if (typeof value === 'number') {
            return Number.isSafeInteger(value) ? value : null;
        }
        if (typeof value === 'string' && /^\d+$/.test(value)) {
            const id = Number(value);
            return Number.isSafeInteger(id) ? id : null;
        }
        return null;
    }
}
