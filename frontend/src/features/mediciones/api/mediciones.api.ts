import { api } from '../../../core/api/api';
import type { MedicionFisica, CrearMedicionDTO, ActualizarMedicionDTO } from '../types';

const BASE_URL = '/monitoreo/mediciones-fisicas';

export const medicionesApi = {
  /**
   * Obtiene todas las mediciones del boxeador actual
   */
  async obtenerMediciones(): Promise<MedicionFisica[]> {
    const { data } = await api.get<MedicionFisica[]>(BASE_URL);
    return data.map(m => ({
      ...m,
      fecha: new Date(m.fecha),
    }));
  },

  /**
   * Obtiene una medición específica por ID
   */
  async obtenerMedicion(id: number): Promise<MedicionFisica> {
    const { data } = await api.get<MedicionFisica>(`${BASE_URL}/${id}`);
    return {
      ...data,
      fecha: new Date(data.fecha),
    };
  },

  /**
   * Crea una nueva medición
   */
  async crearMedicion(medicion: CrearMedicionDTO): Promise<MedicionFisica> {
    const { data } = await api.post<MedicionFisica>(BASE_URL, medicion);
    return {
      ...data,
      fecha: new Date(data.fecha),
    };
  },

  /**
   * Actualiza una medición existente
   */
  async actualizarMedicion(medicion: ActualizarMedicionDTO): Promise<MedicionFisica> {
    const { id, ...payload } = medicion;
    const { data } = await api.patch<MedicionFisica>(`${BASE_URL}/${id}`, payload);
    return {
      ...data,
      fecha: new Date(data.fecha),
    };
  },

  /**
   * Elimina una medición
   */
  async eliminarMedicion(id: number): Promise<void> {
    await api.delete(`${BASE_URL}/${id}`);
  },

  /**
   * Obtiene las últimas N mediciones (para gráficos y evolución)
   */
  async obtenerUltimasMediciones(cantidad: number = 10): Promise<MedicionFisica[]> {
    const { data } = await api.get<MedicionFisica[]>(`${BASE_URL}?limit=${cantidad}`);
    return data.map(m => ({
      ...m,
      fecha: new Date(m.fecha),
    }));
  },
};
