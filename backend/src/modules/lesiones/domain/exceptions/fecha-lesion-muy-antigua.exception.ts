import { DomainException } from "../../../../shared/domain/exceptions";
import { AppErrorCode } from "../../../../shared/exceptions";

import { ANIOS_MAXIMOS_ANTIGUEDAD_LESION } from "../constants";

export class FechaLesionMuyAntiguaException extends DomainException {
    constructor() {
        super(
            `La fecha de la lesión no puede ser anterior a ${ANIOS_MAXIMOS_ANTIGUEDAD_LESION} años desde hoy`,
            AppErrorCode.INVALID_INPUT
        );
    }
}
