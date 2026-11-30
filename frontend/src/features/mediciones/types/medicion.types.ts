import { CategoriaPeso } from '../../../core/types/enums';

// Tipos para las mediciones físicas
export interface Medida {
  valor: number;
  unidad: string;
}

export interface Perimetros {
  brazo?: number | null;
  pecho?: number | null;
  cintura?: number | null;
  cadera?: number | null;
  muslo?: number | null;
  pantorrilla?: number | null;
}

export interface MedicionFisica {
  id: number;
  boxeadorId: number;
  fecha: Date;
  peso: number;
  altura: number;
  porcentajeGrasa?: number | null;
  perimetros?: Perimetros | null;
  envergadura?: number | null;
  categoriaPeso: CategoriaPeso;
}

export interface CrearMedicionDTO {
  peso: number;
  altura: number;
  porcentajeGrasa?: number | null;
  perimetros?: Perimetros | null;
  envergadura?: number | null;
  categoriaPeso: CategoriaPeso;
}

// DTO para actualizar una medición existente
export interface ActualizarMedicionDTO extends Partial<CrearMedicionDTO> {
  id: number;
}

// Tipos para diferencias entre mediciones
export interface DifferenciasMedicion {
  peso?: number | null;
  porcentajeGrasa?: number | null;
  perimetros?: Partial<Perimetros> | null;
}

export interface MedicionConDiferencia extends MedicionFisica {
  diferencia?: DifferenciasMedicion;
}
