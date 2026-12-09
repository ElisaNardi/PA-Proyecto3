import { api } from '../../../core/api';
import { EstadoSugerencia } from '../../../core/types';

export type Resolucion = Exclude<EstadoSugerencia, EstadoSugerencia.PENDIENTE>;

export interface Sugerencia {
  idSugerencia: number;
  boxeadorId: number;
  nombreBoxeador: string;
  texto: string;
  estado: EstadoSugerencia;
  fechaEnvio: string | null;
  fechaResolucion: string | null;
}

export async function listarSugerencias(id: number, entrenador: boolean) {
  const recurso = entrenador ? 'entrenadores' : 'boxeadores';
  const { data } = await api.get<Sugerencia[]>(`/${recurso}/${id}/sugerencias`);
  return data;
}

export function enviarSugerencia(boxeadorId: number, texto: string) {
  return api.post(`/boxeadores/${boxeadorId}/sugerencias`, { texto });
}

export function resolverSugerencia(id: number, estado: Resolucion) {
  return api.patch(`/sugerencias/${id}`, { estado });
}
