import { IsNumber, IsOptional, IsObject, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { CategoriaPeso } from '../../../../../shared/domain/enums';

class PerimetrosDto {
  @IsOptional()
  @IsNumber()
  brazo?: number;

  @IsOptional()
  @IsNumber()
  pecho?: number;

  @IsOptional()
  @IsNumber()
  cintura?: number;

  @IsOptional()
  @IsNumber()
  cadera?: number;

  @IsOptional()
  @IsNumber()
  muslo?: number;

  @IsOptional()
  @IsNumber()
  pantorrilla?: number;
}

export class CrearMedicionDto {
  @IsNumber()
  peso!: number;

  @IsNumber()
  altura!: number;

  @IsOptional()
  @IsNumber()
  porcentajeGrasa?: number | null;

  @IsOptional()
  @IsNumber()
  envergadura?: number | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PerimetrosDto)
  perimetros?: PerimetrosDto | null;

  @IsEnum(CategoriaPeso)
  categoriaPeso!: CategoriaPeso;
}
