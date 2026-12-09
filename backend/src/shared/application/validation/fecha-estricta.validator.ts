import { isISO8601, registerDecorator, ValidationOptions } from 'class-validator';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Fecha de calendario en formato estricto YYYY-MM-DD (sin hora ni zona horaria) y existente
 * (rechaza 2026-02-31). Evita fechas con hora que luego rompen al armar `${fecha}T00:00:00.000Z`.
 */
export function FechaEstricta(validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'fechaEstricta',
            target: object.constructor,
            propertyName: propertyName as string,
            options: {
                message: `${String(propertyName)} debe ser una fecha válida con formato YYYY-MM-DD (sin hora)`,
                ...validationOptions
            },
            validator: {
                validate: (value: unknown) =>
                    typeof value === 'string' && FORMATO_FECHA.test(value) && isISO8601(value, { strict: true })
            }
        });
    };
}
