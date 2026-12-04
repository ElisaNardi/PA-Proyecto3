import { IsDateString, IsOptional } from 'class-validator';

export class EvolucionPesoQueryDto {
  @IsOptional()
  @IsDateString()
  desde?: string;

  @IsOptional()
  @IsDateString()
  hasta?: string;
}
