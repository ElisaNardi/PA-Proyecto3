import { BadRequestException } from '@nestjs/common';

import { ParseIdPipe } from './parse-id.pipe';

describe('ParseIdPipe', () => {
    const pipe = new ParseIdPipe();

    it.each([['1', 1], ['42', 42], ['2147483647', 2147483647]])('acepta %s', (entrada, esperado) => {
        expect(pipe.transform(entrada)).toBe(esperado);
    });

    it.each([[1, 1], [42, 42], [2147483647, 2147483647]])('acepta el number entero %p', (entrada, esperado) => {
        expect(pipe.transform(entrada)).toBe(esperado);
    });

    it.each([0, -1, 2147483648, 1.5, NaN, Infinity, 1e21])('rechaza el number %p con 400', (entrada) => {
        expect(() => pipe.transform(entrada)).toThrow(BadRequestException);
    });

    it.each(['0', '-1', '2147483648', '99999999999999999999', 'abc', '1.5', '1e3', '', ' 5', '5 ', '0x10', '+3'])(
        'rechaza %p con 400',
        (entrada) => {
            expect(() => pipe.transform(entrada)).toThrow(BadRequestException);
        }
    );
});
