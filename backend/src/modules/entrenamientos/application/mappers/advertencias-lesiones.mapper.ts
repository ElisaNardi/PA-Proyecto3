import type { LesionResponse } from '../../../lesiones/application/responses';
import type { AdvertenciaLesionResponse } from '../responses/asignar-entrenamiento.response';

// Una zona se compara sin distinguir mayúsculas ni espacios de más ("Hombro", "hombro " y "HOMBRO" son la misma).
const normalizarZona = (zona: string): string => zona.trim().replace(/\s+/g, ' ').toLowerCase();

export class AdvertenciasLesionesMapper {
    /**
     * Agrupa las lesiones activas por zona: una advertencia por zona, con la cantidad de lesiones.
     * `lesionId` y `zona` son los de la lesión registrada más recientemente (mayor id) de esa zona.
     * Mantiene el orden de primera aparición de cada zona.
     */
    static desdeLesionesActivas(lesiones: Pick<LesionResponse, 'idLesion' | 'zona'>[]): AdvertenciaLesionResponse[] {
        const porZona = new Map<string, Pick<LesionResponse, 'idLesion' | 'zona'>[]>();
        for (const lesion of lesiones) {
            const clave = normalizarZona(lesion.zona);
            porZona.set(clave, [...(porZona.get(clave) ?? []), lesion]);
        }

        return [...porZona.values()].map((grupo) => {
            const masReciente = grupo.reduce((a, b) => (b.idLesion > a.idLesion ? b : a));
            const zona = masReciente.zona.trim().replace(/\s+/g, ' ');
            const cantidad = grupo.length;
            return {
                tipo: 'LESION_ACTIVA' as const,
                lesionId: masReciente.idLesion,
                zona,
                mensaje: cantidad === 1
                    ? `El boxeador tiene una lesión activa en ${zona.toLowerCase()}.`
                    : `El boxeador tiene ${cantidad} lesiones activas en ${zona.toLowerCase()}.`,
                cantidadLesiones: cantidad
            };
        });
    }
}
