import { AppErrorCode } from "../../exceptions";
import { DomainException } from "./domain-exception";

export class MedidaInvalidaException extends DomainException {
    constructor(mensaje: string = 'La medida debe ser un número mayor a 0') {
        super(
            mensaje,
            AppErrorCode.INVALID_INPUT
        );
    }
}
