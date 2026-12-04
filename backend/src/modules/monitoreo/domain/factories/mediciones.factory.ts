import { Injectable } from '@nestjs/common';
import { CreateMedicionFisicaInput } from '../inputs/create-medicion-fisica.input';
import { MedicionFisica } from '../entities/medicion-fisica.entity';
import { Medida } from '../../../../shared/domain/value-objects';
import { Perimetros } from '../value-objects/perimetros.vo';
import { categoriaPesoPara } from '../../../../shared/domain/sevices/categoria-peso.calculator';
import { FechaMedicionFuturaException } from '../exceptions';
import { CategoriaPeso } from '../../../../shared/domain/enums';

@Injectable()
export class MedicionesFactory {
  crear(
    boxeadorId: number,
    fecha: Date,
    peso: number,
    altura: number,
    porcentajeGrasa: number | null,
    envergadura: number | null,
    perimetros: { brazo: number | null; pecho: number | null; cintura: number | null; cadera: number | null; muslo: number | null; pantorrilla: number | null } | null,
    categoriaPeso: CategoriaPeso,
  ): MedicionFisica {
    if (fecha.getTime() > Date.now()) throw new FechaMedicionFuturaException();
    return new MedicionFisica(
      null,
      boxeadorId,
      fecha,
      Medida.create(peso, 'peso'),
      Medida.create(altura, 'altura'),
      porcentajeGrasa != null ? Medida.create(porcentajeGrasa, 'porcentajeGrasa') : null,
      envergadura != null ? Medida.create(envergadura, 'envergadura') : null,
      perimetros ? Perimetros.create(perimetros) : null,
      categoriaPeso,
    );
  }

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
  static reconstitute(d: {
    id: number; boxeadorId: number; fecha: Date; peso: number; altura: number;
    porcentajeGrasa: number | null; envergadura: number | null;
    perimetros: Perimetros | null; categoriaPeso: CategoriaPeso;
  }): MedicionFisica {
    return new MedicionFisica(
      d.id, d.boxeadorId, d.fecha, Medida.create(d.peso, 'peso'), Medida.create(d.altura, 'altura'),
      d.porcentajeGrasa != null ? Medida.create(d.porcentajeGrasa, 'porcentajeGrasa') : null,
      d.envergadura != null ? Medida.create(d.envergadura, 'envergadura') : null,
      d.perimetros, d.categoriaPeso,
    );
  }
}