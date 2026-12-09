import { registerDecorator, ValidationOptions } from 'class-validator';

/** Valida que el string, codificado en UTF-8, no supere `maxBytes` bytes (no caracteres). */
export function MaxBytes(maxBytes: number, validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'maxBytes',
            target: object.constructor,
            propertyName: propertyName as string,
            constraints: [maxBytes],
            options: {
                message: `${String(propertyName)} no puede superar los ${maxBytes} bytes (los caracteres especiales o emojis ocupan más de uno)`,
                ...validationOptions
            },
            validator: {
                validate: (value: unknown) => typeof value === 'string' && Buffer.byteLength(value, 'utf8') <= maxBytes
            }
        });
    };
}
