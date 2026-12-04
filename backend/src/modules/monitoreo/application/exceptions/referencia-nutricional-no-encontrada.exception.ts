import { ApplicationException } from '../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class ReferenciaNutricionalNoEncontradaException extends ApplicationException {
    constructor() {
        super('La referencia nutricional no existe.', AppErrorCode.NOT_FOUND);
    }
}