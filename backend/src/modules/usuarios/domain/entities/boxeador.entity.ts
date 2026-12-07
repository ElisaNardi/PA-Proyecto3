import { NotImplementedException } from "@nestjs/common";

import { CategoriaPeso, Rol } from "../../../../shared/domain/enums";
import { Medida } from "../../../../shared/domain/value-objects";

import { Sexo } from "../enums";
import { Email } from "../value-objects";

import { Usuario } from "./usuario.entity";
import { Not } from "typeorm/browser/find-options/operator/Not.js";

export class Boxeador extends Usuario {
    repo: any;
    constructor(
        id: number | null,
        nombre: string,
        email: Email,
        passwordHash: string,
        private entrenadorId: number | null,
        private readonly pesoInicial: Medida | null,
        private readonly alturaInicial: Medida | null,
        private sexo: Sexo,
        private categoria: CategoriaPeso | null
    ) {
        super(id, nombre, email, passwordHash, Rol.BOXEADOR);
    }

    public vincularA(entrenadorId: number): void {
        this.entrenadorId = entrenadorId;
    }

    // TODO: implementar calculo de categoría de peso
    public calcularCategoria(): CategoriaPeso {
        throw new NotImplementedException();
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
    async existeEmailEnOtraCuenta(email: string, idActual: string): Promise<boolean> {
        const count = await this.repo.count({
            where: { email, id: Not(idActual) },
        });
        return count > 0;
    }
}
