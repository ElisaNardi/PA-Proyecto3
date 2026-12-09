import { IsEmail, MaxLength } from "class-validator";

import { LONGITUD_MAXIMA_EMAIL } from "../../domain/constants";
import { NormalizarEmail } from "../transformers";

export class VincularBoxeadorDto {
    @NormalizarEmail()
    @IsEmail()
    @MaxLength(LONGITUD_MAXIMA_EMAIL, { message: `El email no puede superar los ${LONGITUD_MAXIMA_EMAIL} caracteres` })
    email!: string;
}
