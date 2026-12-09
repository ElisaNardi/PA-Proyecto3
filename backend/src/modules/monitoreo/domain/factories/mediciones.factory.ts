import { CreateMedicionFisicaInput } from '../inputs/create-medicion-fisica.input';
import { MedicionFisica } from '../entities/medicion-fisica.entity';
import { Medida } from '../../../../shared/domain/value-objects';
import { Perimetros } from '../value-objects/perimetros.vo';
import { categoriaPesoPara } from '../../../../shared/domain/services/categoria-peso.calculator';
import { FechaMedicionFuturaException } from '../exceptions';
import { CategoriaPeso } from '../../../../shared/domain/enums';

export class MedicionesFactory {
  /** Creación: valida las invariantes y calcula siempre la categoría a partir del peso. */
  static create(d: CreateMedicionFisicaInput): MedicionFisica {
    if (d.fecha.getTime() > Date.now()) throw new FechaMedicionFuturaException();
    const peso = Medida.create(d.peso, 'peso');
    return new MedicionFisica(
      null, d.boxeadorId, d.fecha, peso, Medida.create(d.altura, 'altura'),
      d.porcentajeGrasa != null ? Medida.create(d.porcentajeGrasa, 'porcentajeGrasa') : null,
      d.envergadura != null ? Medida.create(d.envergadura, 'envergadura') : null,
      d.perimetros ? Perimetros.create(d.perimetros) : null,
      categoriaPesoPara(peso.getMedida()),
    );
  }

  /** Reconstitución: confía en lo persistido, no vuelve a validar. */
  static reconstitute(d: {
    id: number; boxeadorId: number; fecha: Date; peso: number; altura: number;
    porcentajeGrasa: number | null; envergadura: number | null;
    perimetros: Perimetros | null; categoriaPeso: CategoriaPeso;
  }): MedicionFisica {
    return new MedicionFisica(
      d.id, d.boxeadorId, d.fecha, Medida.reconstituir(d.peso), Medida.reconstituir(d.altura),
      d.porcentajeGrasa != null ? Medida.reconstituir(d.porcentajeGrasa) : null,
      d.envergadura != null ? Medida.reconstituir(d.envergadura) : null,
      d.perimetros, d.categoriaPeso,
    );
  }
}
