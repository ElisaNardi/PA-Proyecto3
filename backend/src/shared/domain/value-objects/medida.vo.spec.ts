import { MedidaInvalidaException } from "../exceptions";
import { AppErrorCode } from "../../exceptions";

import { Medida } from "./medida.vo";

describe('Medida', () => {
    it.each([0.01, 1, 72.5, 250])('acepta %p y lo devuelve', (valor) => {
        expect(Medida.crear(valor).getMedida()).toBe(valor);
    });

    it.each([0, -0.01, -1, -72.5])('rechaza %p con MedidaInvalidaException', (valor) => {
        expect(() => Medida.crear(valor)).toThrow(MedidaInvalidaException);
    });

    it('la excepción tiene código INVALID_INPUT', () => {
        expect(() => Medida.crear(0)).toThrow(expect.objectContaining({ code: AppErrorCode.INVALID_INPUT }));
    });
});
