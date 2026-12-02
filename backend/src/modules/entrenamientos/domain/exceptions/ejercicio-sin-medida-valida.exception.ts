import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class EjercicioSinMedidaValidaException extends DomainException {
  constructor() {
    super('El ejercicio debe indicar repeticiones o duración, exclusivamente', AppErrorCode.INVALID_INPUT);
  }
}