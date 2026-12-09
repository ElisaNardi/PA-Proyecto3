import { EmailInvalidoException } from "../exceptions";

import { Email } from "./email.vo";

describe('Email (normalización)', () => {
    it('aplica trim y minúsculas', () => {
        expect(Email.crear('  Juan.Perez@EvoBox.COM  ').getDireccion()).toBe('juan.perez@evobox.com');
    });

    it('normalizar es idempotente', () => {
        expect(Email.normalizar(Email.normalizar(' A@B.com '))).toBe('a@b.com');
    });

    it('sigue rechazando emails inválidos tras normalizar', () => {
        expect(() => Email.crear('   ')).toThrow(EmailInvalidoException);
        expect(() => Email.crear(' sin-arroba ')).toThrow(EmailInvalidoException);
    });
});
