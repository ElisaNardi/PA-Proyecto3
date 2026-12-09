import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";

import { ENTERO_MAXIMO } from "../application/validation";

const ID_MAXIMO = ENTERO_MAXIMO;

@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
    transform(value: string): number {
        if (typeof value !== 'string' || !/^\d+$/.test(value)) {
            throw new BadRequestException('El id debe ser un entero positivo');
        }
        const id = Number(value);
        if (!Number.isSafeInteger(id) || id < 1 || id > ID_MAXIMO) {
            throw new BadRequestException(`El id debe estar entre 1 y ${ID_MAXIMO}`);
        }
        return id;
    }
}
