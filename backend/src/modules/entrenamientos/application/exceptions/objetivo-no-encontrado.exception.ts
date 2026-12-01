import { ApplicationException } from '../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

// El objetivo solicitado no existe dentro del entrenamiento.
export class ObjetivoNoEncontradoException extends ApplicationException {
    constructor() {
        super(
            'Objetivo no encontrado en el entrenamiento',
            AppErrorCode.NOT_FOUND
        );
    }
}