/** Rango admitido para un campo numérico (mismos valores que el backend). */
export interface Rango {
  min: number;
  max: number;
  unidad?: string;
}

interface OpcionesRango {
  /** Cantidad máxima de decimales (2 por defecto; 0 = entero). */
  decimales?: number;
}

const sufijo = (rango: Rango) => (rango.unidad ? ` ${rango.unidad}` : '');

/** `step` de un input numérico según los decimales admitidos. */
export const stepPara = (decimales: number): string => (decimales <= 0 ? '1' : (1 / 10 ** decimales).toFixed(decimales));

/**
 * Valida un número contra su rango con los mismos mensajes que el backend (RangoDecimal).
 * Devuelve el mensaje de error o `null` si es válido. `nombre` va con artículo: "La cantidad de series".
 */
export function validarRango(valor: number, rango: Rango, nombre: string, { decimales = 2 }: OpcionesRango = {}): string | null {
  if (!Number.isFinite(valor)) return `${nombre} debe ser un número`;
  if (Number(valor.toFixed(decimales)) !== valor) {
    return decimales === 0 ? `${nombre} debe ser un número entero` : `${nombre} debe ser un número con hasta ${decimales} decimales`;
  }
  if (valor < rango.min) return `${nombre} debe ser como mínimo ${rango.min}${sufijo(rango)}`;
  if (valor > rango.max) return `${nombre} debe ser como máximo ${rango.max}${sufijo(rango)}`;
  return null;
}

/** Como validarRango, pero un texto vacío es válido (campo opcional). */
export function validarRangoOpcional(texto: string, rango: Rango, nombre: string, opciones?: OpcionesRango): string | null {
  return texto.trim() === '' ? null : validarRango(Number(texto), rango, nombre, opciones);
}

/** Texto obligatorio (ya con trim) con largo máximo. Mensajes iguales a los del backend. */
export function validarTexto(texto: string, nombre: string, maxLength: number): string | null {
  if (texto.trim() === '') return `${nombre} no puede quedar en blanco`;
  if (texto.trim().length > maxLength) return `${nombre} no puede superar los ${maxLength} caracteres`;
  return null;
}

/** Bytes que ocupa un texto en UTF-8 (bcrypt limita la contraseña a 72 bytes). */
export const bytesUtf8 = (texto: string): number => new TextEncoder().encode(texto).length;

/** Primer mensaje de error de una lista de validaciones, o `null` si todas pasan. */
export const primerError = (...errores: (string | null)[]): string | null => errores.find((e) => e !== null) ?? null;

/** Número obligatorio escrito en un input: vacío → "X es obligatorio"; si no, se valida el rango. */
export function validarRangoRequerido(texto: string, rango: Rango, nombre: string, opciones?: OpcionesRango): string | null {
  return texto.trim() === '' ? `${nombre} es obligatorio` : validarRango(Number(texto), rango, nombre, opciones);
}

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email obligatorio, con formato básico y largo máximo. */
export function validarEmail(texto: string, maxLength: number): string | null {
  const email = texto.trim();
  if (email === '') return 'El email no puede quedar en blanco';
  if (!FORMATO_EMAIL.test(email)) return 'El email no es válido';
  if (email.length > maxLength) return `El email no puede superar los ${maxLength} caracteres`;
  return null;
}

/** Fecha obligatoria en formato YYYY-MM-DD y existente (lo que entrega un input type="date"). */
export function validarFechaRequerida(texto: string, nombre: string): string | null {
  if (texto.trim() === '') return `${nombre} es obligatoria`;
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  const existe = /^\d{4}-\d{2}-\d{2}$/.test(texto) && fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
  return existe ? null : `${nombre} no es una fecha válida`;
}
