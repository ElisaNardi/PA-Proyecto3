import { CategoriaPeso } from '../../../../shared/domain/enums';

export interface PerimetrosResponse {
    brazo: number | null;
    pecho: number | null;
    cintura: number | null;
    cadera: number | null;
    muslo: number | null;
    pantorrilla: number | null;
}

export interface MedicionFisicaResponse {
    id: number;
    boxeadorId: number;
    fecha: Date;
    peso: number;
    altura: number;
    porcentajeGrasa: number | null;
    envergadura: number | null;
    perimetros: PerimetrosResponse;
    categoriaPeso: CategoriaPeso;
}
