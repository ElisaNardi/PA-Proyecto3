import { ApplicationException } from'../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

// La rutina solicitada no existe.
export class RutinaNoEncontradaException extends ApplicationException {
    constructor() {
        super(
            'Rutina no encontrada',
            AppErrorCode.NOT_FOUND
        );
    }
}