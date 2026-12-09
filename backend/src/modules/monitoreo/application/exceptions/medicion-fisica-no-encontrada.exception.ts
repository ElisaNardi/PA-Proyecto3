import { ApplicationException } from '../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class MedicionFisicaNoEncontradaException extends ApplicationException {
    constructor() {
        super('El boxeador aún no tiene mediciones físicas registradas.', AppErrorCode.NOT_FOUND);
    }
}