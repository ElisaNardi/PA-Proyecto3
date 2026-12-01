import { ApplicationException } from'../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

// Excepción de aplicación: no se encontró el entrenamiento
// necesario para realizar la operación.

export class EntrenamientoNoEncontradoException
    extends ApplicationException {

    constructor() {
        super(
            'Entrenamiento no encontrado',
            AppErrorCode.NOT_FOUND
        );
    }
}