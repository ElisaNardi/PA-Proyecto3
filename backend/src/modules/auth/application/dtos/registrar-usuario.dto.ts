import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

import { Rol } from '../../../../shared/domain/enums';
import { MaxBytes, NoSoloEspacios, Trim } from '../../../../shared/application/validation';

import { Sexo } from '../../../usuarios/domain/enums';
import { LONGITUD_MAXIMA_EMAIL, LONGITUD_MAXIMA_NOMBRE } from '../../../usuarios/domain/constants';
import { NormalizarEmail } from '../../../usuarios/application/transformers';

// bcrypt solo considera los primeros 72 bytes de la contraseña.
export const BYTES_MAXIMOS_PASSWORD = 72;

export class RegistrarUsuarioDto {
    @Trim()
    @IsString()
    @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
    @MaxLength(LONGITUD_MAXIMA_NOMBRE, { message: `El nombre no puede superar los ${LONGITUD_MAXIMA_NOMBRE} caracteres` })
    nombre!: string;

    @NormalizarEmail()
    @IsEmail()
    @MaxLength(LONGITUD_MAXIMA_EMAIL, { message: `El email no puede superar los ${LONGITUD_MAXIMA_EMAIL} caracteres` })
    email!: string;

    // Sin trim: los espacios forman parte de la contraseña.
    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @NoSoloEspacios({ message: 'La contraseña no puede estar compuesta solo por espacios' })
    @MaxBytes(BYTES_MAXIMOS_PASSWORD, { message: `La contraseña no puede superar los ${BYTES_MAXIMOS_PASSWORD} bytes (los caracteres especiales o emojis ocupan más de uno)` })
    password!: string;

    @IsEnum(Rol)
    rol!: Rol;

    @ValidateIf((dto: RegistrarUsuarioDto) => dto.rol === Rol.BOXEADOR)
    @IsEnum(Sexo)
    sexo?: Sexo;
}
