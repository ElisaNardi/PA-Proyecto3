import { IsOptional } from 'class-validator';

import { FechaEstricta } from '../../../../shared/application/validation';

export class ObtenerResumenNutricionalDto {
    @IsOptional()
    @FechaEstricta({ message: 'La fecha debe tener formato YYYY-MM-DD (sin hora)' })
    fecha?: string;
}
