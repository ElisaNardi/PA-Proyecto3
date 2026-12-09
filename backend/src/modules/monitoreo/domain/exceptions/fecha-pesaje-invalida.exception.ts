import { DomainException } from "../../../../shared/domain/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

export class FechaPesajeInvalidaException extends DomainException {
    constructor() {
        super('La fecha de pesaje debe ser posterior a hoy', AppErrorCode.INVALID_INPUT);
    }
}
