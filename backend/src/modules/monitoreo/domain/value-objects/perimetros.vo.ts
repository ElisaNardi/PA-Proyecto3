import { Medida } from "../../../../shared/domain/value-objects";

import { CrearPerimetrosInput } from "../inputs";

export class Perimetros {
    static create(perimetros: CrearPerimetrosInput): Perimetros {
        return Perimetros.crear({
            brazo: perimetros.brazo ?? null,
            pecho: perimetros.pecho ?? null,
            cintura: perimetros.cintura ?? null,
            cadera: perimetros.cadera ?? null,
            muslo: perimetros.muslo ?? null,
            pantorrilla: perimetros.pantorrilla ?? null,
        });
    }
    /** Reconstruye perímetros ya persistidos sin volver a aplicar las invariantes de creación. */
    static reconstituir(input: CrearPerimetrosInput): Perimetros {
        const medida = (valor?: number | null) => (valor != null ? Medida.reconstituir(valor) : null);
        return new Perimetros(
            medida(input.brazo),
            medida(input.cintura),
            medida(input.cadera),
            medida(input.pecho),
            medida(input.muslo),
            medida(input.pantorrilla)
        );
    }
    diferenciaCon(otro: Perimetros | null) {
        const dif = (a: number | null, b: number | null) =>
            a != null && b != null ? +(a - b).toFixed(2) : null;
        return {
            brazo: dif(this.getBrazo(), otro?.getBrazo() ?? null),
            pecho: dif(this.getPecho(), otro?.getPecho() ?? null),
            cintura: dif(this.getCintura(), otro?.getCintura() ?? null),
            cadera: dif(this.getCadera(), otro?.getCadera() ?? null),
            muslo: dif(this.getMuslo(), otro?.getMuslo() ?? null),
        };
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
