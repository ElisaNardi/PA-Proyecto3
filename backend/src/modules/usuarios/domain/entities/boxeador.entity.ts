import { CategoriaPeso, Rol } from "../../../../shared/domain/enums";
import { Medida } from "../../../../shared/domain/value-objects";

import { Sexo } from "../enums";
import { Email } from "../value-objects";

import { Usuario } from "./usuario.entity";

export class Boxeador extends Usuario {
    constructor(
        id: number | null,
        nombre: string,
        email: Email,
        passwordHash: string,
        private readonly entrenadorId: number | null,
        private readonly pesoInicial: Medida | null,
        private readonly alturaInicial: Medida | null,
        private sexo: Sexo,
        private categoria: CategoriaPeso | null
    ) {
        super(id, nombre, email, passwordHash, Rol.BOXEADOR);
    }

    public getEntrenadorId(): number | null {
        return this.entrenadorId;
    }

    public getPesoInicial(): number | null {
        return this.pesoInicial ? this.pesoInicial.getMedida() : null;
    }

    public getAlturaInicial(): number | null {
        return this.alturaInicial ? this.alturaInicial.getMedida() : null;
    }

    public getSexo(): Sexo {
        return this.sexo;
    }

    public actualizarSexo(sexo: Sexo): void {
        this.sexo = sexo;
    }

    public getCategoria(): CategoriaPeso | null {
        return this.categoria;
    }
}
