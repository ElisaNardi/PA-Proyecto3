import { ApplicationException } from "../../../../shared/application/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

export class EmailEnUsoException extends ApplicationException {
    constructor() {
        super(
            'El email ya está en uso',
            AppErrorCode.CONFLICT
        );
    }
}
