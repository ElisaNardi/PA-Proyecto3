import type { EjercicioNuevo } from '../api/entrenamientos.api';
import { numeroOpcional } from './FormularioAccion.utils';

// Reconstruye exactamente los campos aceptados por el DTO del backend.
export function leerEjercicios(datos: FormData, grupo: string) {
  return datos.getAll(`${grupo}.filas`).map(valor => {
    const p = String(valor);
    const tiempo = datos.get(`${p}.modo`) === 'tiempo';
    const cantidad = Number(datos.get(`${p}.cantidad`));
    const ejercicio: EjercicioNuevo = {
      nombre: String(datos.get(`${p}.nombre`)).trim(),
      descripcion: String(datos.get(`${p}.descripcion`)).trim(),
      series: Number(datos.get(`${p}.series`)),
      repeticiones: tiempo ? null : cantidad,
      duracionSegundos: tiempo ? cantidad : null,
      peso: numeroOpcional(datos, `${p}.peso`),
    };
    return { id: numeroOpcional(datos, `${p}.id`), ejercicio };
  });
}
