import { IsOptional } from "class-validator";

import { FechaEstricta } from "../../../../shared/application/validation";

const MENSAJE_FECHA = 'La fecha debe tener formato YYYY-MM-DD (sin hora)';

export class ObtenerEvolucionQueryDto {
    @IsOptional()
    @FechaEstricta({ message: MENSAJE_FECHA })
    desde?: string;

    @IsOptional()
    @FechaEstricta({ message: MENSAJE_FECHA })
    hasta?: string;
}
