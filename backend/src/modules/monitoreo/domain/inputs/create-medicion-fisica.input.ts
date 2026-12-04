export interface CreateMedicionFisicaInput {
  boxeadorId: number; fecha: Date; peso: number; altura: number;
  porcentajeGrasa?: number | null; envergadura?: number | null;
  perimetros?: {
    brazo?: number | null;
    pecho?: number | null;
    cintura?: number | null;
    cadera?: number | null;
    muslo?: number | null;
    pantorrilla?: number | null;
  } | null;
}