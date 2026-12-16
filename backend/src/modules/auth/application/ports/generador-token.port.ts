import { Rol } from "../../../../shared/domain/enums";

export const GENERADOR_TOKEN_TOKEN = Symbol('IGeneradorToken');

export interface DatosToken {
    idUsuario: number;
    rol: Rol;
}

export interface IGeneradorToken {
    generar(datos: DatosToken): string;
}
