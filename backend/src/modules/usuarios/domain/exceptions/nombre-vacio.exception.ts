import { DomainException } from "../../../../shared/domain/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

export class NombreVacioException extends DomainException {
    constructor() {
        super(
            'El nombre no puede estar vacío',
            AppErrorCode.INVALID_INPUT
        );
    }
}
