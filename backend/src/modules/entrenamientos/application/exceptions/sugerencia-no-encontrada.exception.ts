import { ApplicationException } from '../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class SugerenciaNoEncontradaException extends ApplicationException {
  constructor() {
    super('La sugerencia no existe.', AppErrorCode.NOT_FOUND);
  }
}
