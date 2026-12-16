import { CategoriaPeso } from '../../../../../shared/domain/enums';
import { MedicionesFactory } from '../../../domain/factories/mediciones.factory';
import { MedicionFisicaOrmMapper } from './medicion-fisica-orm.mapper';

describe('MedicionFisicaOrmMapper', () => {
  const completa = () => MedicionesFactory.create({
    boxeadorId: 7,
    fecha: new Date('2026-03-15T10:30:00Z'),
    peso: 70.55,
    altura: 175.5,
    porcentajeGrasa: 14.25,
    envergadura: 181.75,
    perimetros: { brazo: 32.1, pecho: 101.2, cintura: 82.3, cadera: 96.4, muslo: 55.5, pantorrilla: 38.6 },
  });

  it('ida y vuelta (dominio → ORM → dominio) conserva todos los campos', () => {
    const original = completa();

    const orm = MedicionFisicaOrmMapper.toOrm(original);
    orm.id = 99; // asignado por la base al guardar
    const vuelta = MedicionFisicaOrmMapper.toDomain(orm);

    expect(vuelta.id).toBe(99);
    expect(vuelta.boxeadorId).toBe(7);
    expect(vuelta.fecha).toEqual(original.fecha);
    expect(vuelta.peso).toBe(70.55);
    expect(vuelta.altura).toBe(175.5);
    expect(vuelta.porcentajeGrasa).toBe(14.25);
    expect(vuelta.envergadura).toBe(181.75);
    expect(vuelta.perimetros?.getBrazo()).toBe(32.1);
    expect(vuelta.perimetros?.getPecho()).toBe(101.2);
    expect(vuelta.perimetros?.getCintura()).toBe(82.3);
    expect(vuelta.perimetros?.getCadera()).toBe(96.4);
    expect(vuelta.perimetros?.getMuslo()).toBe(55.5);
    expect(vuelta.perimetros?.getPantorrilla()).toBe(38.6);
    expect(vuelta.categoriaPeso).toBe(CategoriaPeso.MEDIANO);
  });

  it('toOrm escribe cada columna de perímetro, incluida pantorrilla', () => {
    const orm = MedicionFisicaOrmMapper.toOrm(completa());

    expect(orm).toMatchObject({
      perimetroBrazo: 32.1, perimetroPecho: 101.2, perimetroCintura: 82.3,
      perimetroCadera: 96.4, perimetroMuslo: 55.5, perimetroPantorrilla: 38.6,
    });
  });

  it('una fila con solo pantorrilla reconstruye los perímetros', () => {
    const orm = MedicionFisicaOrmMapper.toOrm(completa());
    orm.id = 1;
    Object.assign(orm, { perimetroBrazo: null, perimetroPecho: null, perimetroCintura: null, perimetroCadera: null, perimetroMuslo: null });

    const dominio = MedicionFisicaOrmMapper.toDomain(orm);

    expect(dominio.perimetros?.getPantorrilla()).toBe(38.6);
    expect(dominio.perimetros?.getBrazo()).toBeNull();
  });

  it('sin perímetros ni opcionales vuelve null', () => {
    const minima = MedicionesFactory.create({ boxeadorId: 1, fecha: new Date('2026-01-01'), peso: 60, altura: 170 });
    const orm = MedicionFisicaOrmMapper.toOrm(minima);
    orm.id = 2;

    const vuelta = MedicionFisicaOrmMapper.toDomain(orm);

    expect(vuelta.perimetros).toBeNull();
    expect(vuelta.porcentajeGrasa).toBeNull();
    expect(vuelta.envergadura).toBeNull();
  });
});
