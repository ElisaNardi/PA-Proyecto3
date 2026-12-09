import { RANGO_PESO_CORPORAL } from '../../../../shared/domain/constants';

// IMPORTANTE: estos rangos deben mantenerse sincronizados con los del frontend:
//   frontend/src/features/mediciones/utils/rangos-medicion.ts
// (el del peso corporal vive en shared/domain/constants/rango-peso-corporal.ts)
// Rangos admitidos por medida física. Todos caben en numeric(5,2) (máximo 999.99).
export interface RangoMedida { min: number; max: number; unidad: string }

export const RANGOS_MEDICION = {
  peso: RANGO_PESO_CORPORAL,
  altura: { min: 100, max: 250, unidad: 'cm' },
  porcentajeGrasa: { min: 0, max: 100, unidad: '%' },
  envergadura: { min: 100, max: 250, unidad: 'cm' },
  perimetro: { min: 10, max: 300, unidad: 'cm' },
} as const satisfies Record<string, RangoMedida>;
