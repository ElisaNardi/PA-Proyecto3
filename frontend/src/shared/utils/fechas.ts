// La API manda fechas como 'YYYY-MM-DD'. No se usa new Date(string): lo toma como
// medianoche UTC y en Argentina (UTC-3) se muestra el día anterior.

const FECHA_ISO = /^(\d{4})-(\d{2})-(\d{2})/;

/** 'YYYY-MM-DD' → 'DD/MM/YYYY'. Si no tiene ese formato, devuelve el texto tal cual. */
export function formatearFecha(iso: string): string {
  const partes = FECHA_ISO.exec(iso);
  if (!partes) return iso;
  const [, anio, mes, dia] = partes;
  return `${dia}/${mes}/${anio}`;
}

/** 'YYYY-MM-DD' → 'DD/MM'. */
export function formatearFechaCorta(iso: string): string {
  const partes = FECHA_ISO.exec(iso);
  if (!partes) return iso;
  const [, , mes, dia] = partes;
  return `${dia}/${mes}`;
}

const aISOLocal = (fecha: Date): string => {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
};

/** Fecha local de hoy como 'YYYY-MM-DD' (no usa toISOString, que está en UTC). */
export function hoyISO(): string {
  return aISOLocal(new Date());
}

/** Fecha local de mañana como 'YYYY-MM-DD', mismo criterio que hoyISO (día local, sin pasar por UTC). */
export function mananaISO(): string {
  const ahora = new Date();
  // Se construye con año/mes/día locales (+1): suma de calendario, robusta ante cambios de horario de verano.
  return aISOLocal(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1));
}

/** Suma años de calendario a una fecha 'YYYY-MM-DD' (sin pasar por UTC). */
export function sumarAniosISO(iso: string, anios: number): string {
  const [anio, mes, dia] = iso.split('-').map(Number);
  const resultado = new Date(anio + anios, mes - 1, dia);
  return `${resultado.getFullYear()}-${String(resultado.getMonth() + 1).padStart(2, '0')}-${String(resultado.getDate()).padStart(2, '0')}`;
}
