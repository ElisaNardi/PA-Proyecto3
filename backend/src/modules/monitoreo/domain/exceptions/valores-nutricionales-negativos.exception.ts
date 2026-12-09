import { AppErrorCode } from "../../../../shared/exceptions";
import { DomainException } from "../../../../shared/domain/exceptions";

export class ValoresNutricionalesNegativosException extends DomainException {
    constructor() {
        super("El cálculo produjo valores nutricionales inválidos.", AppErrorCode.INVALID_INPUT);
    }
}