import type { AdvertenciaLesion } from '../api/entrenamientos.api';

// Un campo numérico vacío representa null. Un cero ingresado representa 0.
export function numeroOpcional(datos: FormData, nombre: string): number | null {
  const texto = String(datos.get(nombre) ?? '').trim();
  return texto === '' ? null : Number(texto);
}

// Corta el envío con el mensaje de validación; FormularioAccion lo muestra una sola vez bajo el formulario.
export function exigirValido(error: string | null): void {
  if (error) throw new Error(error);
}

/** Advertencias de lesión de la respuesta del backend (asignar y ajustar entrenamiento); vacío si no vienen. */
export function extraerAdvertencias(respuesta: unknown): AdvertenciaLesion[] {
  const data = (respuesta as { data?: { advertencias?: unknown } } | null | undefined)?.data;
  return Array.isArray(data?.advertencias) ? (data.advertencias as AdvertenciaLesion[]) : [];
}
