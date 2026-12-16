import { ApplicationException } from "../../../../shared/application/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

export class UsuarioNoEncontradoException extends ApplicationException {
    constructor() {
        super(
            'Usuario no encontrado',
            AppErrorCode.NOT_FOUND
        );
    }
}
