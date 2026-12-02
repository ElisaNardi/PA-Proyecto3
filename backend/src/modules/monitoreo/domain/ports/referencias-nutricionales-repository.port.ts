import { ReferenciaNutricional } from '../entities';

export const REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN = Symbol('IReferenciasNutricionalesRepository');

export interface ReferenciaNutricionalConBoxeador {
    referencia: ReferenciaNutricional;
    idBoxeador: number;
    idEntrenador: number | null;
}

export interface IReferenciasNutricionalesRepository {
    findVigentesByBoxeadorId(idBoxeador: number): Promise<ReferenciaNutricional[]>;
    findPendientesByBoxeadorId(idBoxeador: number): Promise<ReferenciaNutricional[]>;
    findByIdWithBoxeador(idReferencia: number): Promise<ReferenciaNutricionalConBoxeador | null>;
    save(referencia: ReferenciaNutricional): Promise<ReferenciaNutricional>;
}