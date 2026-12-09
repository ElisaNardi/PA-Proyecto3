import { ENTERO_MAXIMO } from '../../../../shared/application/validation';

// Rangos admitidos, dentro del límite de cada columna:
//   calorías → numeric(6,2) (máx. 9999.99); macronutrientes → numeric(5,2) (máx. 999.99).
export const RANGOS_NUTRICION = {
  calorias: { min: 0, max: 9999.99, unidad: 'kcal' },
  macronutriente: { min: 0, max: 999.99, unidad: 'g' },
  idObjetivo: { min: 1, max: ENTERO_MAXIMO },
} as const;
