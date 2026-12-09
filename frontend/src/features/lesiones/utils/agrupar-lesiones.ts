import type { LesionResponse } from '../api/lesiones.api';

export interface ZonaConLesiones {
  /** Nombre de la zona de la lesión más reciente del grupo (con espacios recortados). */
  zona: string;
  cantidad: number;
  /** Gravedad de la lesión más reciente del grupo (solo informativa cuando cantidad = 1). */
  gravedad: LesionResponse['gravedad'];
}

const normalizar = (zona: string) => zona.trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * Agrupa lesiones por zona, sin distinguir mayúsculas ni espacios de más (mismo criterio que el backend
 * para las advertencias: "Hombro", "hombro " y "HOMBRO" son la misma zona). Mantiene el orden de aparición.
 */
export function agruparLesionesPorZona(lesiones: LesionResponse[]): ZonaConLesiones[] {
  const grupos = new Map<string, LesionResponse[]>();
  for (const lesion of lesiones) {
    const clave = normalizar(lesion.zona);
    grupos.set(clave, [...(grupos.get(clave) ?? []), lesion]);
  }
  return [...grupos.values()].map((grupo) => {
    const reciente = grupo.reduce((a, b) => (b.idLesion > a.idLesion ? b : a));
    return { zona: reciente.zona.trim().replace(/\s+/g, ' '), cantidad: grupo.length, gravedad: reciente.gravedad };
  });
}
