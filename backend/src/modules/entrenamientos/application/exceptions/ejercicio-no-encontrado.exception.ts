import { ApplicationException } from'../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

// El ejercicio solicitado no existe dentro de la rutina.
export class EjercicioNoEncontradoException extends ApplicationException {
    constructor() {
        super(
            'Ejercicio no encontrado en la rutina',
            AppErrorCode.NOT_FOUND
        );
    }
}