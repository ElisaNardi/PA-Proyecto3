import { IsEmail, IsNotEmpty, IsString, MaxLength } from "class-validator";

import { LONGITUD_MAXIMA_EMAIL } from "../../../usuarios/domain/constants";
import { NormalizarEmail } from "../../../usuarios/application/transformers";

export class AutenticarUsuarioDto {
    @NormalizarEmail()
    @IsEmail()
    @MaxLength(LONGITUD_MAXIMA_EMAIL, { message: `El email no puede superar los ${LONGITUD_MAXIMA_EMAIL} caracteres` })
    email!: string;

    // Sin trim ni límite de bytes: no se debe bloquear a usuarios con contraseñas previas a estas reglas.
    @IsString()
    @IsNotEmpty()
    password!: string;
}
