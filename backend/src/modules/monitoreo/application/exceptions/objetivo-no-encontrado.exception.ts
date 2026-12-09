import { ApplicationException } from '../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class ObjetivoNoEncontradoException extends ApplicationException {
    constructor() {
        super('El objetivo no existe o no pertenece al boxeador.', AppErrorCode.NOT_FOUND);
    }
}