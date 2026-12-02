import { MedicionFisica } from '../domain/entities/medicion-fisica.entity';
import { Perimetros } from '../domain/value-objects/perimetros.vo';
import { MedicionesFactory } from '../domain/factories/mediciones.factory';
import { MedicionFisicaOrmEntity } from './persistence/entities/medicion-fisica.orm-entity';

export class MedicionFisicaOrmMapper {
  static toOrm(m: MedicionFisica): MedicionFisicaOrmEntity {
    const o = new MedicionFisicaOrmEntity();
    if (m.id !== null) o.id = m.id;
    o.boxeadorId = m.boxeadorId;
    o.fecha = m.fecha;
    o.peso = m.peso; o.altura = m.altura;
    o.porcentajeGrasa = m.porcentajeGrasa; o.envergadura = m.envergadura;
    o.perimetroBrazo = m.perimetros?.getBrazo() ?? null;
    o.perimetroPecho = m.perimetros?.getPecho() ?? null;
    o.perimetroCintura = m.perimetros?.getCintura() ?? null;
    o.perimetroCadera = m.perimetros?.getCadera() ?? null;
    o.perimetroMuslo = m.perimetros?.getMuslo() ?? null;
    o.categoriaPeso = m.categoriaPeso;
    return o;
  }
  static toDomain(o: MedicionFisicaOrmEntity): MedicionFisica {
    const hayPerimetros = [o.perimetroBrazo, o.perimetroPecho, o.perimetroCintura, o.perimetroCadera, o.perimetroMuslo]
      .some((p) => p != null);
    return MedicionesFactory.reconstitute({
      id: o.id, boxeadorId: o.boxeadorId, fecha: new Date(o.fecha),
      peso: o.peso, altura: o.altura, porcentajeGrasa: o.porcentajeGrasa, envergadura: o.envergadura,
      perimetros: hayPerimetros
        ? Perimetros.create({ brazo: o.perimetroBrazo, pecho: o.perimetroPecho,
            cintura: o.perimetroCintura, cadera: o.perimetroCadera, muslo: o.perimetroMuslo })
        : null,
      categoriaPeso: o.categoriaPeso,
    });
  }
}