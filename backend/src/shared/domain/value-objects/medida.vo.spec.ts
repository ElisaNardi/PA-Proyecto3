import { Medida } from './medida.vo';
import { MedidaInvalidaException } from '../exceptions';

describe('Medida', () => {
  it('crea una medida válida', () => {
    expect(Medida.create(70, 'peso').getMedida()).toBe(70);
  });

  it.each([0, -5, NaN, Infinity])('rechaza %p', (v) => {
    expect(() => Medida.create(v, 'peso')).toThrow(MedidaInvalidaException);
  });
});