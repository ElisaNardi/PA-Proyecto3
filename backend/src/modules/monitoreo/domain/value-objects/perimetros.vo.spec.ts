import {Perimetros} from "./perimetros.vo";

describe('Perimetros', () => {
  it('acepta todos nulos', () => {
    expect(() => Perimetros.create({})).not.toThrow();
  });
  it('rechaza un perímetro negativo', () => {
    expect(() => Perimetros.create({ cintura: -1 })).toThrow();
  });
  it('calcula la diferencia y deja null si falta un dato', () => {
    const a = Perimetros.create({ cintura: 80, brazo: 30 });
    const b = Perimetros.create({ cintura: 85 });
    expect(a.diferenciaCon(b)).toMatchObject({ cintura: -5, brazo: null });
  });
});