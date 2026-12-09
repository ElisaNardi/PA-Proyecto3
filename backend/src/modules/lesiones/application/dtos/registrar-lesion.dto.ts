import { IsEnum } from "class-validator";

import { FechaEstricta, TextoRequerido } from "../../../../shared/application/validation";

import { Gravedad } from "../../domain/enums";
import { LONGITUD_MAXIMA_DESCRIPCION, LONGITUD_MAXIMA_ZONA } from "../../domain/constants";

export class RegistrarLesionDto {
    @TextoRequerido({ nombre: 'La zona', maxLength: LONGITUD_MAXIMA_ZONA })
    zona!: string;

    @TextoRequerido({ nombre: 'La descripción', maxLength: LONGITUD_MAXIMA_DESCRIPCION })
    descripcion!: string;

    @IsEnum(Gravedad)
    gravedad!: Gravedad;

    @FechaEstricta({ message: 'La fecha debe tener formato YYYY-MM-DD (sin hora)' })
    fecha!: string;
}
