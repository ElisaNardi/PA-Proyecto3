import { CategoriaPeso } from '../../../../shared/domain/enums';
import { MedidaInvalidaException } from '../../../../shared/domain/exceptions';
import { FechaMedicionFuturaException } from '../exceptions';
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

  it('rechaza fecha futura', () => {
    expect(() => MedicionesFactory.create({ ...base, fecha: new Date('2999-01-01') }))
      .toThrow(FechaMedicionFuturaException);
  });
});