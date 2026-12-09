// IMPORTANTE: estos límites deben mantenerse sincronizados con los del backend:
//   backend/src/modules/lesiones/domain/constants/limites-lesion.ts
// Si cambian allá, hay que actualizarlos acá (y viceversa).
export const LIMITES_LESION = {
  zonaMaxLength: 100,
  descripcionMaxLength: 255,
  // Antigüedad máxima de la fecha de una lesión.
  aniosMaximosAntiguedad: 30,
} as const;
