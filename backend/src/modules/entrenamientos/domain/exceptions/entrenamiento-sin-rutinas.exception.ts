import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class EntrenamientoSinRutinasException extends DomainException {
  constructor() {
    super('El entrenamiento debe contener al menos una rutina', AppErrorCode.INVALID_INPUT);
  }
}