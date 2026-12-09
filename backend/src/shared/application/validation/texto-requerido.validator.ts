import { applyDecorators } from '@nestjs/common';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

import { Trim } from './trim.transform';

interface TextoRequeridoOptions {
    nombre: string;
    maxLength: number;
}

/** Texto obligatorio: trim, no vacío y con un largo máximo (igual al de su columna), con mensajes en español. */
export function TextoRequerido({ nombre, maxLength }: TextoRequeridoOptions): PropertyDecorator {
    return applyDecorators(
        Trim(),
        IsString({ message: `${nombre} debe ser un texto` }),
        IsNotEmpty({ message: `${nombre} no puede quedar en blanco` }),
        MaxLength(maxLength, { message: `${nombre} no puede superar los ${maxLength} caracteres` })
    );
}
