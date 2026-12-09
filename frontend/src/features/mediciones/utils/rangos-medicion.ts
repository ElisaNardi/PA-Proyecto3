// IMPORTANTE: estos rangos deben mantenerse sincronizados con los del backend:
//   - peso:  backend/src/shared/domain/constants/rango-peso-corporal.ts
//   - resto: backend/src/modules/monitoreo/domain/constants/rangos-medicion.ts
// Si cambian allá, hay que actualizarlos acá (y viceversa).
export const RANGOS_MEDICION = {
  peso: { min: 30, max: 250, unidad: 'kg' },
  altura: { min: 100, max: 250, unidad: 'cm' },
  porcentajeGrasa: { min: 0, max: 100, unidad: '%' },
  envergadura: { min: 100, max: 250, unidad: 'cm' },
  perimetro: { min: 10, max: 300, unidad: 'cm' },
} as const;
