import { Transform } from 'class-transformer';

import { Email } from '../../domain/value-objects';

/** Normaliza el email de un DTO con la misma regla del VO Email (trim + minúsculas). */
export function NormalizarEmail(): PropertyDecorator {
    return Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? Email.normalizar(value) : value));
}
