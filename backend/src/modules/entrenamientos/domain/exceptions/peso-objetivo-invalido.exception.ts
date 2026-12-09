import { DomainException } from '../../../../shared/domain/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

// Excepción de dominio: el peso objetivo, cuando se indica,
// debe ser un número válido y mayor que cero.

export class PesoObjetivoInvalidoException extends DomainException {
    constructor() {
        super(
            'El peso objetivo debe ser mayor que cero',
            AppErrorCode.INVALID_INPUT
        );
    }
}