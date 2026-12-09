// IMPORTANTE: estos rangos deben mantenerse sincronizados con los del backend:
//   - peso:  backend/src/shared/domain/constants/rango-peso-corporal.ts
//   - resto: backend/src/modules/monitoreo/domain/constants/rangos-medicion.ts
// Si cambian allá, hay que actualizarlos acá (y viceversa).
export const RANGOS_MEDICION = {
  peso: { min: 30, max: 250 },
  altura: { min: 100, max: 250 },
  porcentajeGrasa: { min: 0, max: 100 },
  envergadura: { min: 100, max: 250 },
  perimetro: { min: 10, max: 300 },
} as const;
