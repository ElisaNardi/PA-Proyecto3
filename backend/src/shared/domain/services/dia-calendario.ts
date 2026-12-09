// "Hoy" según una zona horaria. Las fechas de calendario (YYYY-MM-DD) se guardan como las 00:00 UTC
// de ese día; aquí se compara contra el día de calendario que rige en la zona configurada.

export const ZONA_HORARIA_POR_DEFECTO = 'America/Argentina/Buenos_Aires';

export function esZonaHorariaValida(zona: string): boolean {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}

/** Día de calendario (YYYY-MM-DD) que rige en `zona` en el instante `ahora`. */
export function hoyEnZona(ahora: Date = new Date(), zona: string = ZONA_HORARIA_POR_DEFECTO): string {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(ahora);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)!.value;
  return `${valor('year')}-${valor('month')}-${valor('day')}`;
}

/** Inicio (00:00 UTC, como se guardan las fechas) del día de calendario de hoy en `zona`. */
export function inicioDeHoy(ahora: Date = new Date(), zona: string = ZONA_HORARIA_POR_DEFECTO): Date {
  return new Date(`${hoyEnZona(ahora, zona)}T00:00:00.000Z`);
}

/** Inicio del día de calendario siguiente a hoy en `zona`. Una fecha es "futura" si es >= a este valor. */
export function inicioDelDiaSiguiente(ahora: Date = new Date(), zona: string = ZONA_HORARIA_POR_DEFECTO): Date {
  return new Date(inicioDeHoy(ahora, zona).getTime() + 24 * 60 * 60 * 1000);
}
