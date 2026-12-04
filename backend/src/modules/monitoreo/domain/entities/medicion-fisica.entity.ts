import { NotImplementedException } from "@nestjs/common";

import { CategoriaPeso } from "../../../../shared/domain/enums";
import { Medida } from "../../../../shared/domain/value-objects";

import { Perimetros } from "../value-objects/perimetros.vo";

export class MedicionFisica {
  constructor(
    private readonly _id: number | null,
    private readonly _boxeadorId: number,
    private readonly _fecha: Date,
    private readonly _peso: Medida,
    private readonly _altura: Medida,
    private readonly _porcentajeGrasa: Medida | null,
    private readonly _envergadura: Medida | null,
    private readonly _perimetros: Perimetros | null,
    private readonly _categoriaPeso: CategoriaPeso,
  ) {}
  get id() { return this._id; }
  get boxeadorId() { return this._boxeadorId; }
  get fecha() { return this._fecha; }
  get peso() { return this._peso.getMedida(); }
  get altura() { return this._altura.getMedida(); }
  get porcentajeGrasa() { return this._porcentajeGrasa?.getMedida() ?? null; }
  get envergadura() { return this._envergadura?.getMedida() ?? null; }
  get perimetros() { return this._perimetros; }
  get categoriaPeso() { return this._categoriaPeso; }
    
    diferenciaCon(anterior: MedicionFisica) {
        const dif = (a: number | null, b: number | null) => (a != null && b != null ? +(a - b).toFixed(2) : null);
        return {
            peso: dif(this.peso, anterior.peso),
            porcentajeGrasa: dif(this.porcentajeGrasa, anterior.porcentajeGrasa),
            perimetros: this._perimetros ? this._perimetros.diferenciaCon(anterior.perimetros) : null,
        };
    }

    // TODO: implementar calculo de distancia a categoria
    public distanciaAcategoria(categoria: CategoriaPeso): number {
        throw new NotImplementedException();
    }

    // TODO: implementar o quitar, está en el diagrama de clases pero no sé qué utilidad tiene
    public calcularVariacionesPeso(pesoReferencia: Medida): number {
        throw new NotImplementedException();
    }

    public getId(): number | null {
        return this.id;
    }

    public getBoxeadorId(): number {
        return this.boxeadorId;
    }

    public getFecha(): Date {
        return this.fecha;
    }

    public getPeso(): number {
        return this.peso;
    }

    public getAltura(): number {
        return this.altura;
    }

    public getPorcentajeGrasa(): number | null {
        return this.porcentajeGrasa;
    }

    public getPerimetroBrazo(): number | null {
        return this.perimetros ? this.perimetros.getBrazo() : null;
    }

    public getPerimetroCintura(): number | null {
        return this.perimetros ? this.perimetros.getCintura() : null;
    }

    public getPerimetroCadera(): number | null {
        return this.perimetros ? this.perimetros.getCadera() : null;
    }

    public getPerimetroPecho(): number | null {
        return this.perimetros ? this.perimetros.getPecho() : null;
    }

    public getPerimetroMuslo(): number | null {
        return this.perimetros ? this.perimetros.getMuslo() : null;
    }

    public getPerimetroPantorrilla(): number | null {
        return this.perimetros ? this.perimetros.getPantorrilla() : null;
    }

    public getEnvergadura(): number | null {
        return this.envergadura;
    }
}
