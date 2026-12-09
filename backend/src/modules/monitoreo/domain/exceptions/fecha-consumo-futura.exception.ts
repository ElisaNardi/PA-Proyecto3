import { DomainException } from "../../../../shared/domain/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

export class FechaConsumoFuturaException extends DomainException {
    constructor() {
        super('La fecha del consumo no puede ser posterior a hoy', AppErrorCode.INVALID_INPUT);
    }
}
