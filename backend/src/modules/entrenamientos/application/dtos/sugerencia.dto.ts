import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import type { ResolucionSugerencia } from '../../domain/entities';
import { EstadoSugerencia } from '../../domain/enums';

export class EnviarSugerenciaDto {
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    texto!: string;
}

export class ConsultarSugerenciasDto {
    @IsOptional()
    @IsEnum(EstadoSugerencia)
    estado?: EstadoSugerencia;
}

export class ResolverSugerenciaDto {
    @IsIn([EstadoSugerencia.TOMADA_EN_CUENTA, EstadoSugerencia.NO_TOMADA_EN_CUENTA])
    estado!: ResolucionSugerencia;
}
