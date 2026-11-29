import { AppErrorCode } from "../../../../shared/exceptions";

import { EmailInvalidoException } from "../exceptions";

import { Email } from "./email.vo";

describe('Email', () => {
    it.each([
        'juan@evobox.com',
        'juan.perez@evobox.com.ar',
        'juan+box@evobox.io',
        'JUAN_99%x@sub.dominio.org',
        'a-b@c-d.co'
    ])('acepta %s', (direccion) => {
        expect(Email.crear(direccion).getDireccion()).toBe(direccion);
    });

    it.each([
        '',
        'juan',
        'juan@',
        '@evobox.com',
        'juan@evobox',
        'juan@evobox.c',
        'juan @evobox.com',
        'juan@@evobox.com',
        'juan@evobox.com '
    ])('rechaza %p con EmailInvalidoException', (direccion) => {
        expect(() => Email.crear(direccion)).toThrow(EmailInvalidoException);
    });

    it('la excepción tiene código INVALID_INPUT y mensaje descriptivo', () => {
        expect(() => Email.crear('roto')).toThrow(expect.objectContaining({
            code: AppErrorCode.INVALID_INPUT,
            message: 'Email con formato inválido'
        }));
    });
});
