import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class SugerenciaYaResueltaException extends DomainException {
  constructor() {
    super('La sugerencia ya fue resuelta.', AppErrorCode.CONFLICT);
  }
}
