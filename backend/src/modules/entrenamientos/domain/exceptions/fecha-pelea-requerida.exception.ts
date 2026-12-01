import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class FechaPeleaRequeridaException extends DomainException {
  constructor() {
    super('El entrenamiento pre-pelea requiere una fecha de pelea', AppErrorCode.INVALID_INPUT);
  }
}