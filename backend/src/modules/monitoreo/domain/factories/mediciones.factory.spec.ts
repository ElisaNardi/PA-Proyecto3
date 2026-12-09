import { CategoriaPeso } from '../../../../shared/domain/enums';
import { MedidaInvalidaException } from '../../../../shared/domain/exceptions';
import { FechaMedicionFuturaException } from '../exceptions';
import { Perimetros } from '../value-objects/perimetros.vo';
import { MedicionesFactory } from './mediciones.factory';

describe('MedicionesFactory', () => {
  const base = { boxeadorId: 1, fecha: new Date('2026-01-10'), peso: 60, altura: 170 };

  it('calcula la categoría de peso', () => {
    expect(MedicionesFactory.create(base).categoriaPeso).toBe(CategoriaPeso.LIGERO);
  });

  it('acepta los campos opcionales en null', () => {
    const m = MedicionesFactory.create({ ...base, porcentajeGrasa: null, envergadura: null, perimetros: null });
    expect(m.porcentajeGrasa).toBeNull();
    expect(m.perimetros).toBeNull();
  });

  it('rechaza peso <= 0', () => {
    expect(() => MedicionesFactory.create({ ...base, peso: 0 })).toThrow(MedidaInvalidaException);
  });

  it('rechaza altura <= 0', () => {
    expect(() => MedicionesFactory.create({ ...base, altura: -1 })).toThrow(MedidaInvalidaException);
  });

  it.each([
    [150, CategoriaPeso.PESADO],
    [60, CategoriaPeso.LIGERO],
  ])('la categoría se deriva siempre del peso (%p kg)', (peso, esperada) => {
    expect(MedicionesFactory.create({ ...base, peso }).categoriaPeso).toBe(esperada);
  });

  it('reconstituye una fila guardada con altura 0 sin lanzar', () => {
    const m = MedicionesFactory.reconstitute({
      id: 5, boxeadorId: 1, fecha: new Date('2026-01-10'), peso: 70, altura: 0,
      porcentajeGrasa: 0, envergadura: 0, perimetros: Perimetros.reconstituir({ brazo: 0, cintura: 0 }),
      categoriaPeso: CategoriaPeso.MEDIANO,
    });
    expect(m.altura).toBe(0);
    expect(m.porcentajeGrasa).toBe(0);
    expect(m.envergadura).toBe(0);
    expect(m.perimetros?.getBrazo()).toBe(0);
    expect(m.categoriaPeso).toBe(CategoriaPeso.MEDIANO);
  });

  it('reconstituye el peso en 0 sin lanzar (el mapper ORM no valida)', () => {
    expect(() => MedicionesFactory.reconstitute({
      id: 6, boxeadorId: 1, fecha: new Date(), peso: 0, altura: 170,
      porcentajeGrasa: null, envergadura: null, perimetros: null, categoriaPeso: CategoriaPeso.MOSCA,
    })).not.toThrow();
  });

  it('rechaza fecha futura', () => {
    expect(() => MedicionesFactory.create({ ...base, fecha: new Date('2999-01-01') }))
      .toThrow(FechaMedicionFuturaException);
  });
});