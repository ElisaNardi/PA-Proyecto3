import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class RutinaSinEjerciciosException extends DomainException {
  constructor() {
    super('Cada rutina debe tener al menos un ejercicio', AppErrorCode.INVALID_INPUT);
  }
}