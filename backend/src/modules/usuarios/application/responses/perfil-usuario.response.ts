import { CategoriaPeso, Rol } from "../../../../shared/domain/enums";
import { Sexo } from "../../domain/enums";

export interface PerfilUsuarioResponse {
    idUsuario: number;
    nombre: string;
    email: string;
    rol: Rol;
    sexo: Sexo | null;
    categoria: CategoriaPeso | null;
    pesoInicial: number | null;
    pesoActual: number | null;
    envergadura: number | null;
    alturaInicial: number | null;
    entrenadorId: number | null;
}
