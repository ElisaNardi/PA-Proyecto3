import { hoyISO, mananaISO } from '../../../shared/utils/fechas';
import { primerError, validarFechaRequerida, validarRangoRequerido } from '../../../shared/utils/validacion';
import { RANGOS_NUTRICION } from './limites-nutricion';

const { calorias, macronutriente } = RANGOS_NUTRICION;

/** Valores tal como están en los inputs (texto): un campo vacío es "obligatorio", no 0. */
export interface ValoresNutricionales {
  calorias: string;
  proteinas: string;
  carbohidratos: string;
  grasas: string;
}

/** Valida calorías y macros con los mismos mensajes que el backend (consumo y ajuste del entrenador). */
export function validarValoresNutricionales(v: ValoresNutricionales, sustantivos: 'consumidas' | 'diarias'): string | null {
  const consumo = sustantivos === 'consumidas';
  return primerError(
    validarRangoRequerido(v.calorias, calorias, consumo ? 'La cantidad de calorías consumidas' : 'La cantidad de calorías diarias'),
    validarRangoRequerido(v.proteinas, macronutriente, consumo ? 'La cantidad de proteínas consumidas' : 'La cantidad de proteínas'),
    validarRangoRequerido(v.carbohidratos, macronutriente, consumo ? 'La cantidad de carbohidratos consumidos' : 'La cantidad de carbohidratos'),
    validarRangoRequerido(v.grasas, macronutriente, consumo ? 'La cantidad de grasas consumidas' : 'La cantidad de grasas'),
  );
}

/** Consumo: fecha obligatoria y no posterior a hoy (mismo mensaje que el backend). */
export function validarFechaConsumo(fecha: string): string | null {
  return primerError(
    validarFechaRequerida(fecha, 'La fecha'),
    fecha > hoyISO() ? 'La fecha del consumo no puede ser posterior a hoy' : null,
  );
}

/** Pesaje: fecha obligatoria y posterior a hoy (mismo mensaje que el backend). */
export function validarFechaPesaje(fecha: string): string | null {
  return primerError(
    validarFechaRequerida(fecha, 'La fecha de pesaje'),
    fecha < mananaISO() ? 'La fecha de pesaje debe ser posterior a hoy' : null,
  );
}
