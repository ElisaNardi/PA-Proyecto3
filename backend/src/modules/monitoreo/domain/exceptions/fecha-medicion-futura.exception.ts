import { DomainException } from "../../../../shared/domain/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

export class FechaMedicionFuturaException extends DomainException {
    constructor() {
        super('La fecha de la medición no puede ser en el futuro', AppErrorCode.INVALID_INPUT);
    }
}
