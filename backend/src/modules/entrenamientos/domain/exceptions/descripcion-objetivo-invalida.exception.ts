import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

// Excepción de dominio: todo objetivo debe describir
// la meta que se desea alcanzar.

export class DescripcionObjetivoInvalidaException extends DomainException {
    constructor() {
        super(
            'La descripción del objetivo es obligatoria',
            AppErrorCode.INVALID_INPUT
        );
    }
}