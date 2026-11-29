import { ForbiddenException } from "@nestjs/common";

import { AutorizacionValidator } from "./autorizacion.validator";

describe('AutorizacionValidator', () => {
    it('no lanza si el id esperado coincide con el autenticado', () => {
        expect(() => AutorizacionValidator.validar(3, 3)).not.toThrow();
    });

    it.each([
        [3, 9],
        [9, 3],
        [0, 1]
    ])('lanza 403 si el id esperado %p no coincide con el autenticado %p', (esperado, autenticado) => {
        expect(() => AutorizacionValidator.validar(esperado, autenticado)).toThrow(ForbiddenException);
    });
});
