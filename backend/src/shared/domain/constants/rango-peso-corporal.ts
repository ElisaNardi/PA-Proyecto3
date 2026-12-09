// IMPORTANTE: este rango debe mantenerse sincronizado con el del frontend:
//   frontend/src/features/mediciones/utils/rangos-medicion.ts
// Peso corporal admitido (kg): lo usan las mediciones físicas y el peso objetivo de los entrenamientos.
export const RANGO_PESO_CORPORAL = { min: 30, max: 250, unidad: 'kg' } as const;
