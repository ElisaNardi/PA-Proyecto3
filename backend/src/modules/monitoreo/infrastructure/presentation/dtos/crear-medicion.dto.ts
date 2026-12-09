import { IsObject, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

import { RangoDecimal } from '../../../../../shared/application/validation';

import { RANGOS_MEDICION } from '../../../domain/constants';

const { peso, altura, porcentajeGrasa, envergadura, perimetro } = RANGOS_MEDICION;

class PerimetrosDto {
  @IsOptional()
  @RangoDecimal(perimetro.min, perimetro.max, { nombre: 'El perímetro de brazo', unidad: perimetro.unidad })
  brazo?: number;

  @IsOptional()
  @RangoDecimal(perimetro.min, perimetro.max, { nombre: 'El perímetro de pecho', unidad: perimetro.unidad })
  pecho?: number;

  @IsOptional()
  @RangoDecimal(perimetro.min, perimetro.max, { nombre: 'El perímetro de cintura', unidad: perimetro.unidad })
  cintura?: number;

  @IsOptional()
  @RangoDecimal(perimetro.min, perimetro.max, { nombre: 'El perímetro de cadera', unidad: perimetro.unidad })
  cadera?: number;

  @IsOptional()
  @RangoDecimal(perimetro.min, perimetro.max, { nombre: 'El perímetro de muslo', unidad: perimetro.unidad })
  muslo?: number;

  @IsOptional()
  @RangoDecimal(perimetro.min, perimetro.max, { nombre: 'El perímetro de pantorrilla', unidad: perimetro.unidad })
  pantorrilla?: number;
}

// La categoría de peso no se recibe: el servidor la calcula a partir del peso.
export class CrearMedicionDto {
  @RangoDecimal(peso.min, peso.max, { nombre: 'El peso', unidad: peso.unidad })
  peso!: number;

  @RangoDecimal(altura.min, altura.max, { nombre: 'La altura', unidad: altura.unidad })
  altura!: number;

  @IsOptional()
  @RangoDecimal(porcentajeGrasa.min, porcentajeGrasa.max, { nombre: 'El porcentaje de grasa', unidad: porcentajeGrasa.unidad })
  porcentajeGrasa?: number | null;

  @IsOptional()
  @RangoDecimal(envergadura.min, envergadura.max, { nombre: 'La envergadura', unidad: envergadura.unidad })
  envergadura?: number | null;

  @IsOptional()
  @IsObject({ message: 'Los perímetros deben ser un objeto' })
  @ValidateNested()
  @Type(() => PerimetrosDto)
  perimetros?: PerimetrosDto | null;
}
