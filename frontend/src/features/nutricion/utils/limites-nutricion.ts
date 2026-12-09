// IMPORTANTE: estos límites deben mantenerse sincronizados con los del backend:
//   backend/src/modules/monitoreo/domain/constants/rangos-nutricion.ts
// (calorías → numeric(6,2), máx. 9999.99; macronutrientes → numeric(5,2), máx. 999.99)
// Si cambian allá, hay que actualizarlos acá (y viceversa).
export const RANGOS_NUTRICION = {
  calorias: { min: 0, max: 9999.99, unidad: 'kcal' },
  macronutriente: { min: 0, max: 999.99, unidad: 'g' },
} as const;
