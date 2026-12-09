import { Transform } from 'class-transformer';

/** Aplica trim a los strings; cualquier otro tipo se deja intacto para que lo rechace la validación. */
export function Trim(): PropertyDecorator {
    return Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));
}
