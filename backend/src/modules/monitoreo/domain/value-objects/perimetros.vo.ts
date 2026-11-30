import { create } from "domain";
import { Medida } from "../../../../shared/domain/value-objects";

import { CrearPerimetrosInput } from "../inputs";

export class Perimetros {
    static create(perimetros: { brazo?: number | null; pecho?: number | null; cintura?: number | null; cadera?: number | null; muslo?: number | null; }): Perimetros | null {
      throw new Error('Method not implemented.');
    }
    diferenciaCon(perimetros: Perimetros | null) {
        throw new Error("Method not implemented.");
    }
    private constructor(
        private readonly brazo: Medida | null,
        private readonly cintura: Medida | null,
        private readonly cadera: Medida | null,
        private readonly pecho: Medida | null,
        private readonly muslo: Medida | null,
        private readonly pantorrilla: Medida | null
    ) {}

    public static crear(input: CrearPerimetrosInput): Perimetros {
        const brazoValidado = input.brazo != null ? Medida.create(input.brazo, 'brazo') : null; 
        const cinturaValidada = input.cintura != null ? Medida.create(input.cintura, 'cintura') : null;
        const caderaValidada = input.cadera != null ? Medida.create(input.cadera, 'cadera') : null;
        const pechoValidado = input.pecho != null ? Medida.create(input.pecho, 'pecho') : null;
        const musloValidado = input.muslo != null ? Medida.create(input.muslo, 'muslo') : null;
        const pantorrillaValidada = input.pantorrilla != null ? Medida.create(input.pantorrilla, 'pantorrilla') : null;
        
        return new Perimetros(
            brazoValidado,
            cinturaValidada,
            caderaValidada,
            pechoValidado,
            musloValidado,
            pantorrillaValidada
        );
    }

    public getBrazo(): number | null {
        return this.brazo?.getMedida() ?? null;
    }

    public getCintura(): number | null {
        return this.cintura?.getMedida() ?? null;
    }

    public getCadera(): number | null {
        return this.cadera?.getMedida() ?? null;
    }

    public getPecho(): number | null {
        return this.pecho?.getMedida() ?? null;
    }

    public getMuslo(): number | null {
        return this.muslo?.getMedida() ?? null;
    }

    public getPantorrilla(): number | null {
        return this.pantorrilla?.getMedida() ?? null;
    }
}
