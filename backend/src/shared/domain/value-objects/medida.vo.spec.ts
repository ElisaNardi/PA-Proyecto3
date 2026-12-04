import { AppErrorCode } from '../../exceptions';
import { MedidaInvalidaException } from '../exceptions';
import { Medida } from './medida.vo';

describe('Medida', () => {
  it.each([0.01, 1, 70, 72.5, 250])('acepta %p y lo devuelve', valor => {
    expect(Medida.crear(valor).getMedida()).toBe(valor);
  });

  it.each([0, -0.01, -1, -72.5, NaN, Infinity])('rechaza %p', valor => {
    expect(() => Medida.create(valor, 'peso')).toThrow(MedidaInvalidaException);
  });

  it('la excepción tiene código INVALID_INPUT', () => {
    expect(() => Medida.crear(0)).toThrow(expect.objectContaining({ code: AppErrorCode.INVALID_INPUT }));
  });

  it('permite cero en medidas no negativas, como un peso realizado', () => {
    expect(Medida.crearNoNegativa(0).getMedida()).toBe(0);
    expect(() => Medida.crearNoNegativa(-1)).toThrow(MedidaInvalidaException);
  });
});
