import { ApplicationException } from '../../../../shared/application/exceptions';
import { AppErrorCode } from '../../../../shared/exceptions';

export class ReferenciaNutricionalYaResueltaException extends ApplicationException {
    constructor() {
        super('La sugerencia nutricional ya fue resuelta.', AppErrorCode.CONFLICT);
    }
}