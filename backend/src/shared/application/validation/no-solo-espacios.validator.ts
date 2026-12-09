import { registerDecorator, ValidationOptions } from 'class-validator';

/** Rechaza strings compuestos únicamente por espacios en blanco (sin modificar el valor). */
export function NoSoloEspacios(validationOptions?: ValidationOptions): PropertyDecorator {
    return (object, propertyName) => {
        registerDecorator({
            name: 'noSoloEspacios',
            target: object.constructor,
            propertyName: propertyName as string,
            options: {
                message: `${String(propertyName)} no puede estar compuesto solo por espacios`,
                ...validationOptions
            },
            validator: {
                validate: (value: unknown) => typeof value === 'string' && value.trim().length > 0
            }
        });
    };
}
